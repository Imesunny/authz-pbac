// open-weather.service.ts

import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosResponse } from 'axios';
import {
  CurrentWeather,
  DailyWeatherForecast,
  Options,
  ThreeHourlyForecast,
} from './types';
import { firstValueFrom } from 'rxjs';
import { TemperatureUnitType, WeatherExcludeType } from './const';
import { ConfigurationService } from '@shared/configuration/configuration.service';

@Injectable()
export class OpenWeatherClient {
  private readonly apiKey: string;
  private readonly URL: string;
  private readonly oneAPICallURL: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly config: ConfigurationService,
  ) {
    this.apiKey = this.config.openWeather().apiKey;
    this.URL = `${this.config.openWeather().url}/2.5`;
    this.oneAPICallURL = `${this.config.openWeather().url}/3.0/onecall`;
  }

  async getCurrentWeather(options: Options): Promise<CurrentWeather> {
    const url = `${this.URL}/weather`;
    const response: AxiosResponse = await firstValueFrom(
      this.httpService.get(url, {
        params: {
          lat: options.lat,
          lon: options.lon,
          appid: this.apiKey,
          units: TemperatureUnitType.METRIC,
        },
      }),
    );
    return response.data;
  }

  async getThreeHourlyForecast(options: Options): Promise<ThreeHourlyForecast> {
    const url = `${this.URL}/forecast`;
    const response: AxiosResponse = await firstValueFrom(
      this.httpService.get(url, {
        params: {
          lat: options.lat,
          lon: options.lon,
          appid: this.apiKey,
          cnt: 5,
          units: TemperatureUnitType.METRIC,
        },
      }),
    );
    return response.data;
  }

  async getDailyForecast(options: Options): Promise<DailyWeatherForecast> {
    const response: AxiosResponse = await firstValueFrom(
      this.httpService.get(this.oneAPICallURL, {
        params: {
          lat: options.lat,
          lon: options.lon,
          appid: this.apiKey,
          exclude: `${WeatherExcludeType.CURRENT},${WeatherExcludeType.MINUTELY},${WeatherExcludeType.HOURLY}`,
          units: TemperatureUnitType.METRIC,
        },
      }),
    );
    return response.data;
  }
}
