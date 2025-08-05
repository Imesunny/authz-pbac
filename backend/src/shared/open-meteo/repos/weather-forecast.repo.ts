import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WeatherForecast,
  WeatherForecastDocument,
} from '../schemas/weather-forecast.schema';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class WeatherForecastRepo {
  private readonly logger = new LoggerService(WeatherForecastRepo.name);

  constructor(
    @InjectModel(WeatherForecast.name)
    private weatherForecastModel: Model<WeatherForecastDocument>,
  ) {}

  async create(
    weatherForecast: Partial<WeatherForecast>,
  ): Promise<WeatherForecastDocument> {
    const newForecast = new this.weatherForecastModel(weatherForecast);
    return await newForecast.save();
  }

  async findByLocation(
    longitude: number,
    latitude: number,
    maxDistanceMeters = 5000, // Use forecasts within 5km by default
  ): Promise<WeatherForecastDocument | null> {
    return await this.weatherForecastModel
      .findOne({
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [longitude, latitude],
            },
            $maxDistance: maxDistanceMeters,
          },
        },
        expiresAt: { $gt: new Date() }, // Only return non-expired forecasts
      })
      .sort({ fetchedAt: -1 }) // Get most recent
      .exec();
  }

  async findByFarmId(farmId: string): Promise<WeatherForecastDocument | null> {
    return await this.weatherForecastModel
      .findOne({
        farmId,
        // Only return records where polyhouseId is null, undefined or empty string
        $or: [
          { polyhouseId: { $exists: false } },
          { polyhouseId: null },
          { polyhouseId: '' },
        ],
        expiresAt: { $gt: new Date() }, // Only return non-expired forecasts
      })
      .sort({ fetchedAt: -1 }) // Get most recent
      .exec();
  }

  async findByFarmHierarchy(
    farmId: string,
    polyhouseId?: string,
    zoneId?: string,
    nurseryId?: string,
  ): Promise<WeatherForecastDocument | null> {
    const query: any = { farmId };

    if (polyhouseId) query.polyhouseId = polyhouseId;
    if (zoneId) query.zoneId = zoneId;
    if (nurseryId) query.nurseryId = nurseryId;

    return await this.weatherForecastModel
      .findOne({
        ...query,
        expiresAt: { $gt: new Date() },
      })
      .sort({ fetchedAt: -1 })
      .exec();
  }

  async getAllActiveFarmLocations(): Promise<
    { farmId: string; coordinates: [number, number] }[]
  > {
    // Find all unique farm locations that have recent forecasts
    const uniqueFarms = await this.weatherForecastModel
      .aggregate([
        { $sort: { fetchedAt: -1 } },
        {
          $group: {
            _id: '$farmId',
            location: { $first: '$location' },
          },
        },
      ])
      .exec();

    return uniqueFarms.map((farm) => ({
      farmId: farm._id,
      coordinates: farm.location.coordinates,
    }));
  }

  async deleteExpired(): Promise<number> {
    const result = await this.weatherForecastModel.deleteMany({
      expiresAt: { $lt: new Date() },
    });
    return result.deletedCount || 0;
  }
}
