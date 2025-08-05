import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { OpenMeteoClient } from './open-meteo.client';
import {
  WeatherForecast,
  WeatherForecastSchema,
} from './schemas/weather-forecast.schema';
import { WeatherForecastRepo } from './repos/weather-forecast.repo';
import { OpenMeteoCacheService } from './services/open-meteo-cache.service';
import { ConfigurationModule } from '../configuration/configuration.module';
import { FarmModule } from '../../farm/farm.module'; // Adjust path as needed

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigurationModule,
    FarmModule,
    MongooseModule.forFeature([
      { name: WeatherForecast.name, schema: WeatherForecastSchema },
    ]),
  ],
  providers: [OpenMeteoClient, WeatherForecastRepo, OpenMeteoCacheService],
  exports: [OpenMeteoClient, OpenMeteoCacheService],
})
export class OpenMeteoModule {}
