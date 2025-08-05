import {
  Injectable,
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ApiClient } from '@shared/apiClient/api.client';
import { APIMethod } from '@shared/apiClient/const';
import { RequestBuilder } from '@shared/apiClient/request.builder';
import { IrrigationInput, OpenMeteoForecastResponse } from './open-meteo.dto';
import { ConfigurationService } from '@shared/configuration/configuration.service';

@Injectable()
export class OpenMeteoClient {
  private readonly apiClient: ApiClient;

  constructor(private readonly configService: ConfigurationService) {
    this.apiClient = new ApiClient('https://api.open-meteo.com/v1', {
      'Content-Type': 'application/json',
    });
  }

  private validateCoordinates(latitude: number, longitude: number): void {
    if (latitude < -90 || latitude > 90) {
      throw new BadRequestException(
        'Latitude must be between -90 and 90 degrees',
      );
    }
    if (longitude < -180 || longitude > 180) {
      throw new BadRequestException(
        'Longitude must be between -180 and 180 degrees',
      );
    }
  }

  /**
   * Convert shortwave radiation (W/m²) to Lux
   * Using standard conversion for daylight: 1 W/m² ≈ 120 lux
   */
  private convertRadiationToLux(radiation: number): number {
    if (typeof radiation !== 'number' || radiation < 0) {
      return 0;
    }
    return radiation * 120; // W/m² to Lux
  }

  private calculateAverage(values: number[]): number {
    if (!Array.isArray(values) || values.length === 0) {
      return 0;
    }
    const validValues = values.filter((v) => v !== null && !isNaN(v));
    return validValues.length
      ? Number(
          (validValues.reduce((a, b) => a + b, 0) / validValues.length).toFixed(
            2,
          ),
        )
      : 0;
  }

  async getWeatherForecast(
    latitude: number,
    longitude: number,
  ): Promise<IrrigationInput> {
    try {
      this.validateCoordinates(latitude, longitude);

      const requestBuilder = new RequestBuilder(APIMethod.GET, '/forecast')
        .setQueryParam('latitude', latitude.toString())
        .setQueryParam('longitude', longitude.toString())
        .setQueryParam('daily', 'et0_fao_evapotranspiration,precipitation_sum')
        .setQueryParam('forecast_days', '1')
        .setQueryParam('timezone', 'auto');

      const response = await this.apiClient.request<OpenMeteoForecastResponse>(
        requestBuilder,
      );

      if (!response?.data?.daily) {
        throw new ServiceUnavailableException(
          'Invalid response from weather service',
        );
      }

      return {
        et0: response.data.daily.et0_fao_evapotranspiration[0] || 0,
        precipitation: response.data.daily.precipitation_sum[0] || 0,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      if (error?.response?.status === 429) {
        throw new ServiceUnavailableException(
          'Weather service rate limit exceeded',
        );
      }
      throw new ServiceUnavailableException(
        `Failed to fetch weather forecast: ${error.message}`,
      );
    }
  }
}
