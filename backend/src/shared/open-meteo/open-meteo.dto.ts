export interface OpenMeteoHistoricalResponse {
  hourly: any;
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    surface_pressure_mean: number[];
    windspeed_10m_max: number[];
    shortwave_radiation_sum: number[];
    relative_humidity_2m_mean: number[];
  };
  daily_units: {
    time: string;
    temperature_2m_max: string;
    temperature_2m_min: string;
    precipitation_sum: string;
    surface_pressure_mean: string;
    windspeed_10m_max: string;
    shortwave_radiation_sum: string;
    relative_humidity_2m_mean: string;
  };
  latitude: number;
  longitude: number;
  timezone: string;
  elevation: number;
}

export interface ET0Input {
  temperature: number;
  humidity: number;
  windSpeedKmph: number;
  pressureHpa: number;
  lightLux: number;
  latitude: number;
  dayOfYear: number;
  precipitation: number;
}

export interface OpenMeteoForecastResponse {
  daily: {
    time: string[];
    et0_fao_evapotranspiration: number[];
    precipitation_sum: number[];
  };
  daily_units: {
    et0_fao_evapotranspiration: string;
    precipitation_sum: string;
  };
}

export interface IrrigationInput {
  et0: number;
  precipitation: number;
}
