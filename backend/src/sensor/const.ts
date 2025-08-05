export const TempParamId = 'PMENV1A2B3F';
export const HumidityParamId = 'PMHUMAHD25D';
export const VpdParamId = 'PMTEMHUMVPD';

function calculateSVP(temp: number): number {
  return 610.7 * 10 ** ((7.5 * temp) / (237.3 + temp));
}

export function calculateVPD(humidity: number, temp: number): number {
  const vpd = calculateSVP(temp) * ((100 - humidity) / 100);

  return Number((vpd / 1000).toFixed(2));
}

export enum SensorLocation {
  Inside = 'inside',
  Outside = 'outside',
}

function getDaylightHours(lat: number, dayOfYear: number): number {
  const deg2rad = (deg: number) => deg * (Math.PI / 180);
  const phi = deg2rad(lat);
  const delta = 0.409 * Math.sin(((2 * Math.PI) / 365) * dayOfYear - 1.39);
  const ws = Math.acos(-Math.tan(phi) * Math.tan(delta));
  return (24 / Math.PI) * ws;
}

export function calculateET0FromSensorData({
  temperature, // °C
  humidity, // %
  windSpeedKmph, // km/h
  pressureHpa, // hPa
  lightLux, // Lux
  latitude, // degrees
  dayOfYear, // 1–365
}: {
  temperature: number;
  humidity: number;
  windSpeedKmph: number;
  pressureHpa: number;
  lightLux: number;
  latitude: number;
  dayOfYear: number;
}): number {
  const u2 = windSpeedKmph / 3.6; // m/s
  const P = pressureHpa / 10; // hPa to kPa
  const T = temperature;

  // Psychrometric constant γ (kPa/°C)
  const gamma = 0.000665 * P;

  // Slope of saturation vapor pressure curve (Δ) in kPa/°C
  const es = 0.6108 * Math.exp((17.27 * T) / (T + 237.3));
  const delta = (4098 * es) / Math.pow(T + 237.3, 2);
  const ea = (humidity / 100) * es;

  // Get daylight hours based on latitude and DOY
  const daylightHours = getDaylightHours(latitude, dayOfYear);

  // Estimate Rs from average light intensity (Lux)
  // Rs (MJ/m²/day) = Lux * daylight_seconds * 0.0079 / 1_000_000
  const Rs = (lightLux * daylightHours * 3600 * 0.0079) / 1_000_000;

  const Rn = 0.75 * Rs;
  const G = 0;

  const ET0 =
    (0.408 * delta * (Rn - G) + gamma * (900 / (T + 273)) * u2 * (es - ea)) /
    (delta + gamma * (1 + 0.34 * u2));

  return Number(ET0.toFixed(2));
}
