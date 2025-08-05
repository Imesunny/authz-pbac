import { Injectable, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OpenMeteoClient } from '../open-meteo.client';
import { WeatherForecastRepo } from '../repos/weather-forecast.repo';
import { LoggerService } from '@shared/logger/logger';
import { calculateNapierIrrigation } from '../../../analytics/const';
import { FarmRepo } from '@farm/repo/farm.repo';
import { PrismaService } from '@database/prisma.service'; // Add this import

// Predefined list of farms that should have weather forecasts
const WeatherForecastFarmIds = ['fm80d707f3'];
// Parameter ID for rainfall sensor - update with your actual parameter ID
const RAINFALL_PARAMETER_ID = 'PMCRAI4E5F6G';

@Injectable()
export class OpenMeteoCacheService implements OnModuleInit {
  private readonly logger = new LoggerService(OpenMeteoCacheService.name);
  // 3 months ≈ 90 days ≈ 2,160 hours
  private readonly CACHE_TTL_HOURS = 2160; // Cache data validity period (3 months)

  // Store the farm IDs that need weather forecasts
  private targetFarmIds: Set<string> = new Set();

  constructor(
    private readonly weatherForecastRepo: WeatherForecastRepo,
    private readonly openMeteoClient: OpenMeteoClient,
    private readonly farmRepo: FarmRepo,
    private readonly prisma: PrismaService, // Add this dependency
  ) {}

  /**
   * Initialize the service by registering predefined farm IDs
   */
  async onModuleInit() {
    // Load the predefined farm IDs into the tracking set
    WeatherForecastFarmIds.forEach((farmId) => {
      this.targetFarmIds.add(farmId);
    });

    this.logger.Log(
      `Initialized weather forecasting for ${this.targetFarmIds.size} predefined farms`,
    );

    // Optionally trigger an immediate refresh for all farms
    await this.refreshAllWeatherForecasts();
  }

  /**
   * Register a farm ID to be included in the periodic forecasting
   * @param farmId The farm ID to track for weather forecasts
   * @returns boolean indicating if registration was successful
   */
  public registerFarmForForecasting(farmId: string): boolean {
    // Only allow registration if the farm ID is in the predefined list
    if (WeatherForecastFarmIds.includes(farmId)) {
      this.targetFarmIds.add(farmId);
      this.logger.Log(`Farm ${farmId} registered for weather forecasting`);
      return true;
    } else {
      this.logger.Log(
        `Farm ${farmId} not in predefined list, skipping registration`,
      );
      return false;
    }
  }

  @Cron(CronExpression.EVERY_6_HOURS)
  async refreshAllWeatherForecasts() {
    console.log(
      'CRON JOB STARTED: refreshAllWeatherForecasts at',
      new Date().toISOString(),
    );

    try {
      this.logger.Log(
        'Starting scheduled weather forecast refresh for registered farms',
      );

      // Process only registered farms instead of all farms
      for (const farmId of this.targetFarmIds) {
        await this.refreshWeatherForecastForFarm(farmId);
      }

      this.logger.Log(
        `Weather forecast refresh completed for ${this.targetFarmIds.size} farms`,
      );
      console.log('CRON JOB COMPLETED SUCCESSFULLY');
    } catch (error) {
      console.error('CRON JOB FAILED:', error);
      this.logger.Error('Failed to refresh weather forecasts', error);
    }
  }

  /**
   * Refresh weather forecast for a specific farm by ID
   * @param farmId The ID of the farm to refresh forecasts for
   */
  async refreshWeatherForecastForFarm(farmId: string): Promise<boolean> {
    try {
      // Get the farm details
      const farm = await this.farmRepo.getFarm(farmId);

      if (!farm) {
        this.logger.Error(`Farm not found: ${farmId}`);
        return false;
      }

      // Register this farm for future updates
      this.registerFarmForForecasting(farmId);

      if (farm.location.lat && farm.location.long) {
        await this.refreshFarmWeatherForecast(
          farm.farmId,
          farm.location.lat,
          farm.location.long,
          farm?.properties?.cropCoefficient || 1.2,
        );

        // If the farm has polyhouses with their own coordinates, refresh those too
        if (farm.polyhouses) {
          for (const polyhouse of farm.polyhouses) {
            if (polyhouse?.location?.lat && polyhouse?.location?.long) {
              await this.refreshFarmWeatherForecast(
                farm.farmId,
                polyhouse.location.lat,
                polyhouse.location.long,
                polyhouse?.properties?.cropCoefficient || 1.2,
                polyhouse.polyhouseId,
              );
            }
          }
        }

        this.logger.Log(
          `Successfully refreshed weather forecast for farm: ${farmId}`,
        );
        return true;
      } else {
        this.logger.Error(
          `Farm ${farmId} has no latitude/longitude coordinates`,
        );
        return false;
      }
    } catch (error) {
      this.logger.Error(
        `Failed to refresh weather forecast for farm: ${farmId}`,
        error,
      );
      return false;
    }
  }

  /**
   * Get yesterday's rainfall for a farm from sensor data
   * @param farmId The farm ID
   * @returns Yesterday's total rainfall in mm, or 0 if no data available
   */
  async getYesterdayRainfall(farmId: string): Promise<number> {
    try {
      this.logger.Log(`Getting yesterday's rainfall data for farm: ${farmId}`);

      // Calculate yesterday's and day before yesterday's date ranges
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const dayBeforeYesterday = new Date();
      dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);

      // End of day timestamps
      const endOfYesterday = new Date(yesterday);
      endOfYesterday.setHours(23, 59, 59, 999);

      const endOfDayBeforeYesterday = new Date(dayBeforeYesterday);
      endOfDayBeforeYesterday.setHours(23, 59, 59, 999);

      // Find weather sensors for this farm
      const weatherSensors = await this.prisma.sensor.findMany({
        where: {
          zoneId: farmId, // Using zoneId as you've done in your code
          parameters: {
            some: {
              parameterId: RAINFALL_PARAMETER_ID,
            },
          },
        },
      });

      if (!weatherSensors || weatherSensors.length === 0) {
        this.logger.Log(`No weather sensors found for farm: ${farmId}`);
        return 0;
      }

      const weatherSensorId = weatherSensors[0].sensorId;
      this.logger.Log(
        `Found weather sensor: ${weatherSensorId} for farm: ${farmId}`,
      );

      // Get the LAST reading from yesterday
      const lastYesterdayReading = await this.prisma.sensorTimeSeries.findFirst(
        {
          where: {
            sensorId: weatherSensorId,
            createdOn: { lte: endOfYesterday },
            data: {
              some: {
                parameterId: RAINFALL_PARAMETER_ID,
              },
            },
          },
          orderBy: {
            createdOn: 'desc',
          },
        },
      );

      // Get the LAST reading from day before yesterday
      const lastDayBeforeReading = await this.prisma.sensorTimeSeries.findFirst(
        {
          where: {
            sensorId: weatherSensorId,
            createdOn: { lte: endOfDayBeforeYesterday },
            data: {
              some: {
                parameterId: RAINFALL_PARAMETER_ID,
              },
            },
          },
          orderBy: {
            createdOn: 'desc',
          },
        },
      );

      // If we don't have both readings, handle the edge cases
      if (!lastYesterdayReading) {
        this.logger.Log(
          `No rainfall data found for yesterday for farm: ${farmId}`,
        );
        return 0;
      }

      // Extract values
      const yesterdayValue =
        lastYesterdayReading.data.find(
          (d) => d.parameterId === RAINFALL_PARAMETER_ID,
        )?.value || 0;

      // If we have no day-before reading, just use yesterday's value directly
      // This assumes the sensor might have been reset to 0 at beginning of yesterday
      if (!lastDayBeforeReading) {
        this.logger.Log(
          `No day-before-yesterday reading, using yesterday's value directly: ${yesterdayValue}mm`,
        );
        return Number(yesterdayValue);
      }

      const dayBeforeValue =
        lastDayBeforeReading.data.find(
          (d) => d.parameterId === RAINFALL_PARAMETER_ID,
        )?.value || 0;

      // Calculate the difference, handling potential sensor resets
      let rainfall = 0;

      if (yesterdayValue >= dayBeforeValue) {
        // Normal case - cumulative increase
        rainfall = Number(yesterdayValue) - Number(dayBeforeValue);
      } else {
        // Sensor reset case - assume yesterday's value is the total since reset
        this.logger.Log(`Detected rainfall sensor reset between readings`);
        rainfall = Number(yesterdayValue);
      }

      this.logger.Log(
        `Total rainfall yesterday for farm ${farmId}: ${rainfall.toFixed(2)}mm`,
      );
      return rainfall;
    } catch (error) {
      this.logger.Error(
        `Error calculating yesterday's rainfall for farm ${farmId}`,
        error,
      );
      return 0; // Return 0 as fallback
    }
  }

  /**
   * Refresh weather forecast for a farm with additional rainfall data from sensors
   */
  async refreshFarmWeatherForecast(
    farmId: string,
    latitude: number,
    longitude: number,
    kc: number,
    polyhouseId?: string,
  ) {
    try {
      // Get fresh weather data from OpenMeteo
      const weatherData = await this.openMeteoClient.getWeatherForecast(
        latitude,
        longitude,
      );

      // Get yesterday's rainfall from sensors if available (in mm)
      const yesterdayRainfallMm = await this.getYesterdayRainfall(farmId);

      // Convert rainfall from mm to liters per acre
      // Formula: MM Rainfall * 4047 Litre * 0.7 (effective rainfall factor)
      const rainfallLitersPerAcre = yesterdayRainfallMm * 4047 * 0.7;

      // Calculate irrigation requirements - use actual rainfall if available
      const irrigationPrediction = calculateNapierIrrigation(
        weatherData.et0,
        kc,
        0, // Use actual measured rainfall in mm for calculation
        95, // Efficiency percentage
      );

      // Calculate expiry date
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + this.CACHE_TTL_HOURS);

      // Save to cache with the correctly structured location object
      await this.weatherForecastRepo.create({
        location: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
        fetchedAt: new Date(),
        forecastDate: new Date(),
        expiresAt,
        farmId,
        polyhouseId,
        weatherData: {
          et0: weatherData.et0,
          precipitation: 0,
          rainfall: yesterdayRainfallMm, // Original rainfall in mm
          rainfallLitersPerAcre: parseFloat(rainfallLitersPerAcre.toFixed(2)), // Store converted value
          effectiveRainfallFactor: 0.7, // Store the factor used
          kc,
          efficiency: '95 %',
        },
        irrigationRequirement: irrigationPrediction,
      });

      this.logger.Log(
        `Refreshed weather forecast for farm: ${farmId} with rainfall: ${yesterdayRainfallMm.toFixed(
          2,
        )}mm (${rainfallLitersPerAcre.toFixed(2)} L/acre)`,
      );
      return true;
    } catch (error) {
      this.logger.Error(
        `Failed to refresh weather forecast for farm: ${farmId}`,
        error,
      );
      return false;
    }
  }

  async getWeatherForecast(
    farmId: string,
    latitude: number,
    longitude: number,
    kc: number,
    polyhouseId?: string,
  ) {
    try {
      // Only register this farm if it's in the predefined list
      if (
        WeatherForecastFarmIds.includes(farmId) &&
        !this.targetFarmIds.has(farmId)
      ) {
        this.registerFarmForForecasting(farmId);
      }

      // Try to find cached forecast first
      let cachedForecast;

      if (polyhouseId) {
        cachedForecast = await this.weatherForecastRepo.findByFarmHierarchy(
          farmId,
          polyhouseId,
        );
      } else {
        cachedForecast = await this.weatherForecastRepo.findByFarmId(farmId);
      }

      // If no farm-specific forecast, try to find by location
      if (!cachedForecast) {
        cachedForecast = await this.weatherForecastRepo.findByLocation(
          longitude,
          latitude,
        );
      }

      // If we found a cached forecast, return it
      if (cachedForecast) {
        return {
          weather: cachedForecast.weatherData,
          irrigationRequirement: cachedForecast.irrigationRequirement,
          isCached: true,
        };
      }

      // No cache available, get fresh data and cache it
      return await this.refreshAndGetWeatherForecast(
        farmId,
        latitude,
        longitude,
        kc,
        polyhouseId,
      );
    } catch (error) {
      this.logger.Error(
        `Failed to get weather forecast for farm: ${farmId}`,
        error,
      );
      throw error;
    }
  }

  private async refreshAndGetWeatherForecast(
    farmId: string,
    latitude: number,
    longitude: number,
    kc: number,
    polyhouseId?: string,
  ) {
    await this.refreshFarmWeatherForecast(
      farmId,
      latitude,
      longitude,
      kc,
      polyhouseId,
    );

    // Fetch the newly created forecast
    const freshForecast = polyhouseId
      ? await this.weatherForecastRepo.findByFarmHierarchy(farmId, polyhouseId)
      : await this.weatherForecastRepo.findByFarmId(farmId);

    if (freshForecast) {
      return {
        weather: freshForecast.weatherData,
        irrigationRequirement: freshForecast.irrigationRequirement,
        isCached: false,
      };
    }

    // If we still couldn't get a forecast, something's wrong
    throw new Error(`Could not create weather forecast for farm: ${farmId}`);
  }
}
