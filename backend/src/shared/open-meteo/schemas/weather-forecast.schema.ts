import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherForecastDocument = WeatherForecast & Document;

@Schema({
  timestamps: true,
  collection: 'WeatherForecastsTimeSeries', // Change collection name here
})
export class WeatherForecast {
  @Prop({
    required: true,
    type: Object,
  })
  location: {
    type: string;
    coordinates: [number, number];
  };

  @Prop({ required: true })
  fetchedAt: Date;

  @Prop({ required: true })
  forecastDate: Date;

  @Prop({ required: true })
  expiresAt: Date;

  @Prop({ required: true })
  farmId: string;

  @Prop()
  polyhouseId?: string;

  @Prop()
  zoneId?: string;

  @Prop()
  nurseryId?: string;

  @Prop({ type: Object, required: true })
  weatherData: {
    et0: number;
    precipitation: number;
    kc: number;
    efficiency: string;
    rainfallLitersPerAcre: number;
    effectiveRainfallFactor: number;
    rainfall: number; // Added field for actual recorded rainfall from sensors
  };

  @Prop({ type: Object, required: true })
  irrigationRequirement: {
    etc: string;
    pe: string;
    nir: string;
    gir: string;
    gir_ha_liters: string;
    gir_acre_liters: string;
    gir_ha_m3: string;
    gir_acre_m3: string;
  };
}

export const WeatherForecastSchema =
  SchemaFactory.createForClass(WeatherForecast);

// Add the geospatial index for the location field
WeatherForecastSchema.index({ 'location.coordinates': '2dsphere' });

// Add TTL index on expiresAt to automatically remove expired documents
// 3 months = 90 days ≈ 7,776,000 seconds
WeatherForecastSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 7776000 });
