/*eslint-disable*/
import {
  Controller,
  Get,
  Param,
  HttpCode,
  HttpStatus,
  Query,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { AnalyticsService } from '@analytics/analytics.service';
import {
  HarvestedBreakupResponseDto,
  CropAnalyticsResponseDto,
  MortatilityRateResponseDto,
  TaskTatResponseDto,
  SensorGraphDataDto,
  AnalyticsGraphDto,
} from '@analytics/dto/analytics.dto';
import { AnalyticsType } from './const';
import { FarmEntity } from '@farm/entity/farm.entity';
import { FarmService } from '@farm/farm.service';
import { FarmMetricsDto } from '@farm/dto/farm.dto';
import { firstValueFrom } from 'rxjs';
import { HttpService } from '@nestjs/axios';
import { AnalyticsMapper } from './napper/analytics.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { PreferencesService } from 'preferences/preferences.service';
import { UnitConversionService } from 'preferences/unit-conversion/unit-conversion.service';
import {
  ConversionData,
  SensorEntityForConversion,
  UniversalUnitConverter,
} from '@shared/utils/universal-unit-converter';

@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly farmService: FarmService,
    private readonly httpService: HttpService,
    private readonly preferencesService: PreferencesService,
    private readonly unitConversionService: UnitConversionService,
    private readonly universalUnitConverter: UniversalUnitConverter, // Add this
  ) {}

  @Get('')
  async getFarmAnalyticsGraph(
    @Query('farmId') farmId: string,
    @Query('type') type: AnalyticsType,
  ): Promise<AnalyticsGraphDto> {
    if (!farmId || farmId.trim() === '') {
      throw new BadRequestException('farmId is required');
    }

    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }

    switch (type) {
      case AnalyticsType.MORTALITY_RATIO:
        return this.analyticsService.getFarmMortalityRate(farmId);

      case AnalyticsType.HARVEST_BY_BATCH:
        return this.analyticsService.getHarvest(farmId);

      case AnalyticsType.TASK:
        return this.analyticsService.getTasksData(farmId);

      case AnalyticsType.HARVEST_BY_LIFE_CYCLE:
        return this.analyticsService.getHarvest(farmId);

      default:
        throw new BadRequestException('invalid type parameter');
    }
  }

  @Get('farm/:farmId/metrics')
  @HttpCode(HttpStatus.OK)
  async getFarmMetrics(
    @Param('farmId') farmId: string,
  ): Promise<FarmMetricsDto> {
    return await this.analyticsService.getFarmMetrics(farmId);
  }

  @Get(':zoneId/parameters/:parameterId')
  @HttpCode(HttpStatus.OK)
  async getZoneSensorsData(
    @Param('zoneId') zoneId: string,
    @Param('parameterId') parameterId: string,
    @Query('duration') duration: string,
  ): Promise<SensorGraphDataDto> {
    return this.analyticsService.getZoneSensorData(
      zoneId,
      parseInt(duration),
      parameterId,
    );
  }

  @Get('sensor-data/:sensorId')
  @HttpCode(HttpStatus.OK)
  async getSensorsData(
    @Param('sensorId') sensorId: string,
    @Query('duration') duration: string,
    @Query('zoneId') zoneId: string,
    @Query('parameterId') parameterId: string,
    @Query('isCumulative') isCumulative: boolean,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<SensorGraphDataDto> {
    if (!zoneId) {
      throw new NotFoundException(`zoneId required`);
    }

    const sensorGraphData: SensorGraphDataDto =
      await this.analyticsService.getSensorData(
        sensorId,
        parseInt(duration),
        zoneId,
        parameterId,
        isCumulative,
      );

    const preference = await this.preferencesService.findByParameterId(
      parameterId,
      currentUser.organisationId,
    );

    if (preference && preference.defaultUnit !== preference.userPreferredUnit) {
      let fromUnit = preference.defaultUnit;
      let toUnit = preference.userPreferredUnit;

      if (preference.userPreferredUnit === 'Celcius') {
        toUnit = '°C';
      } else if (preference.userPreferredUnit === 'Percentage') {
        toUnit = '%';
      }
      if (preference.defaultUnit === 'Celcius') {
        fromUnit = '°C';
      } else if (preference.defaultUnit === 'Percentage') {
        fromUnit = '%';
      }

      const conversion = await this.unitConversionService.findByFromTo(
        fromUnit,
        toUnit,
      );

      if (conversion) {
        // Create sensor entity for conversion
        const sensorEntity: SensorEntityForConversion = {
          zoneId,
          properties: sensorGraphData?.properties || {},
        };

        const conversionData: ConversionData = {
          fromUnit: fromUnit || '',
          toUnit: toUnit,
          formula: conversion.formula,
          defaultParameters: conversion?.defaultParameters || {},
        };

        // Convert values using universal converter
        sensorGraphData.values = await Promise.all(
          sensorGraphData.values.map(async (value) => {
            const convertedValue = await this.universalUnitConverter.convert(
              Number(value),
              conversionData,
              sensorEntity,
              currentUser.organisationId,
            );
            return Number(convertedValue.toFixed(2));
          }),
        );

        sensorGraphData.unit = preference.userPreferredUnit;

        // Handle cumulative data if present
        if (sensorGraphData.cumulativeData) {
          sensorGraphData.cumulativeData.values = await Promise.all(
            sensorGraphData.cumulativeData.values.map(async (value) => {
              return await this.universalUnitConverter.convert(
                Number(value),
                conversionData,
                sensorEntity,
                currentUser.organisationId,
              );
            }),
          );
        }
      }
    }

    return sensorGraphData;
  }

  @Get('sensor-data/vpd/sensor/:sensorId/:zoneId')
  @HttpCode(HttpStatus.OK)
  async getVpdData(
    @Param('zoneId') zoneId: string,
    @Param('sensorId') sensorId: string,
    @Query('duration') duration: string,
  ) {
    return await this.analyticsService.getVpdData(
      zoneId,
      parseInt(duration),
      sensorId,
    );
  }

  @Get('harvesteed-breakup/:id')
  @HttpCode(HttpStatus.OK)
  async getHarvestedBreakup(
    @Param('id') id: string,
  ): Promise<HarvestedBreakupResponseDto[]> {
    return this.analyticsService.getHarvestedBreakupData(id);
  }

  @Get('farm-utilization-based-on-stages/:id')
  @HttpCode(HttpStatus.OK)
  async getFarmUtilizationBasedOnStages(
    @Param('id') id: string,
  ): Promise<CropAnalyticsResponseDto[]> {
    return this.analyticsService.getFarmUtilizationBasedOnStages(id);
  }

  @Get('farm-utilization-based-on-crops/:id')
  @HttpCode(HttpStatus.OK)
  async getFarmUtilizationBasedOnCrop(
    @Param('id') id: string,
  ): Promise<CropAnalyticsResponseDto[]> {
    return this.analyticsService.getFarmUtilizationBasedOnCrop(id);
  }

  @Get('mortality-rate/:id')
  @HttpCode(HttpStatus.OK)
  async getMortalityRate(
    @Param('id') id: string,
  ): Promise<MortatilityRateResponseDto[]> {
    return this.analyticsService.getMortalityRateData(id);
  }

  @Get('task-tat/:id')
  @HttpCode(HttpStatus.OK)
  async getTaskTat(@Param('id') id: string): Promise<TaskTatResponseDto[]> {
    return this.analyticsService.getTaskTat(id);
  }

  @Get('parameters/:zoneId')
  @HttpCode(HttpStatus.OK)
  async getInitialGraphData(
    @Param('zoneId') zoneId: string,
  ): Promise<SensorGraphDataDto[]> {
    return this.analyticsService.getInitialGraphData(zoneId);
  }

  @Get('farms/:farmId/ndvi')
  @HttpCode(HttpStatus.OK)
  async getFarmNDVI(@Param('farmId') farmId: string): Promise<any> {
    if (!farmId || farmId.trim() === '') {
      throw new BadRequestException('farmId is required');
    }

    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }
    if (!farm.isNDVIEnabled) {
      throw new BadRequestException(`NDVI is not enabled for farm: ${farmId}`);
    }

    return this.analyticsService.getFarmNDVI(farm.polygonId);
  }
  @Get('farms/:farmId/ndvi/history')
  @HttpCode(HttpStatus.OK)
  async getFarmNDVIHistory(
    @Param('farmId') farmId: string,
    @Query('startDate') startDate: number,
    @Query('endDate') endDate: number,
  ): Promise<any> {
    if (!farmId || farmId.trim() === '') {
      throw new BadRequestException('farmId is required');
    }
    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }
    if (!farm.isNDVIEnabled) {
      throw new BadRequestException(`NDVI is not enabled for farm: ${farmId}`);
    }
    return this.analyticsService.getNDVIHistory(
      farm.polygonId,
      startDate,
      endDate,
    );
  }

  @Get('farms/:farmId/ndvi/images')
  @HttpCode(HttpStatus.OK)
  async getFarmNDVIImageHistory(
    @Param('farmId') farmId: string,
    @Query('startDate') startDate: number,
    @Query('endDate') endDate: number,
  ): Promise<any> {
    if (!farmId || farmId.trim() === '') {
      throw new BadRequestException('farmId is required');
    }
    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }

    if (!farm.isNDVIEnabled) {
      throw new BadRequestException(`NDVI is not enabled for farm: ${farmId}`);
    }

    return this.analyticsService.getNDVIImageHistory(
      farm.polygonId,
      startDate,
      endDate,
    );
  }

  @Get('farms/:farmId/')
  @HttpCode(HttpStatus.OK)
  async getFarmLayer(
    @Param('farmId') farmId: string,
    @Query('url') url: string,
  ): Promise<any> {
    if (!url || url.trim() === '') {
      throw new BadRequestException('url is required');
    }

    if (!farmId || farmId.trim() === '') {
      throw new BadRequestException('farmId is required');
    }
    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }
    if (!farm.isNDVIEnabled) {
      throw new BadRequestException(`NDVI is not enabled for farm: ${farmId}`);
    }

    try {
      const response = await firstValueFrom(
        this.httpService.get(url, {
          responseType: 'json', // Use this if you're expecting image data
        }),
      );

      return response.data;
    } catch (error) {
      throw new BadRequestException(
        `Failed to fetch data from URL: ${error.message}`,
      );
    }
  }

  @Get('farms/:farmId/irrigation-prediction')
  @HttpCode(HttpStatus.OK)
  async getFarmIrrigationPrediction(
    @Param('farmId') farmId: string,
  ): Promise<any> {
    if (!farmId || farmId.trim() === '') {
      throw new BadRequestException('farmId is required');
    }

    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }

    // Initialize response object
    const response: Record<string, any> = {};

    // Add farm irrigation data
    response[farm.farmId] = await this.analyticsService.getIrrigationForecast(
      farm.location.lat,
      farm.location.long,
      farm?.properties?.cropCoefficient || 1.2,
      farmId,
    );

    // Add polyhouse irrigation data
    await Promise.all(
      farm.polyhouses.map(async (polyhouse) => {
        if (
          polyhouse.location &&
          typeof polyhouse.location.lat === 'number' &&
          typeof polyhouse.location.long === 'number'
        ) {
          response[polyhouse.polyhouseId] =
            await this.analyticsService.getIrrigationForecast(
              polyhouse.location.lat,
              polyhouse.location.long,
              polyhouse?.properties?.cropCoefficient || 1.2,
              farmId,
              polyhouse.polyhouseId,
            );
        }
      }),
    );

    return { irrigationResponse: response };
  }
}
