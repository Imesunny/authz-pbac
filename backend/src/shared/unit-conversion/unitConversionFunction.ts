// Type for the conversion functions
export type ConversionFunction = (value: number) => number;

// Conversion functions
export const m3ToLiter: ConversionFunction = (value: number) => value * 1000;
export const m3ToMilliliter: ConversionFunction = (value: number) =>
  value * 1000000;
export const m3ToCubicCm: ConversionFunction = (value: number) =>
  value * 1000000;
export const m3ToCubicDm: ConversionFunction = (value: number) => value * 1000;

export const literToM3: ConversionFunction = (value: number) => value / 1000;
export const literToMilliliter: ConversionFunction = (value: number) =>
  value * 1000;
export const literToCubicCm: ConversionFunction = (value: number) =>
  value * 1000;
export const literToCubicDm: ConversionFunction = (value: number) => value;

// Voltage conversions
export const vToMv: ConversionFunction = (value: number) => value * 1000;
export const vToKv: ConversionFunction = (value: number) => value / 1000;
export const mvToV: ConversionFunction = (value: number) => value / 1000;
export const kvToV: ConversionFunction = (value: number) => value * 1000;

// Energy conversions
export const kwhToWh: ConversionFunction = (value: number) => value * 1000;
export const kwhToMwh: ConversionFunction = (value: number) => value / 1000;
export const kwhToJ: ConversionFunction = (value: number) => value * 3600000;
export const whToKwh: ConversionFunction = (value: number) => value / 1000;
export const mwhToKwh: ConversionFunction = (value: number) => value * 1000;
export const jToKwh: ConversionFunction = (value: number) => value / 3600000;

// Temperature conversions
export const celsiusToFahrenheit: ConversionFunction = (value: number) =>
  (value * 9) / 5 + 32;
export const celsiusToKelvin: ConversionFunction = (value: number) =>
  value + 273.15;
export const fahrenheitToCelsius: ConversionFunction = (value: number) =>
  ((value - 32) * 5) / 9;
export const kelvinToCelsius: ConversionFunction = (value: number) =>
  value - 273.15;

// Wind speed conversions
export const kmhrToMs: ConversionFunction = (value: number) => value / 3.6;
export const kmhrToMph: ConversionFunction = (value: number) =>
  value / 1.609344;
export const kmhrToKnots: ConversionFunction = (value: number) => value / 1.852;
export const msToKmhr: ConversionFunction = (value: number) => value * 3.6;
export const mphToKmhr: ConversionFunction = (value: number) =>
  value * 1.609344;
export const knotsToKmhr: ConversionFunction = (value: number) => value * 1.852;

// Rainfall intensity conversions
export const mmhToInh: ConversionFunction = (value: number) => value / 25.4;
export const mmhToCmh: ConversionFunction = (value: number) => value / 10;
export const inhToMmh: ConversionFunction = (value: number) => value * 25.4;
export const cmhToMmh: ConversionFunction = (value: number) => value * 10;

// Pressure conversions (hPa, bar, kPa)
export const hpaToBar: ConversionFunction = (value: number) => value / 1000;
export const hpaToKpa: ConversionFunction = (value: number) => value / 10;
export const barToHpa: ConversionFunction = (value: number) => value * 1000;
export const barToKpa: ConversionFunction = (value: number) => value * 100;
export const kpaToHpa: ConversionFunction = (value: number) => value * 10;
export const kpaToBar: ConversionFunction = (value: number) => value / 100;

// Length/Depth conversions (cm, m, mm)
export const cmToM: ConversionFunction = (value: number) => value / 100;
export const cmToMm: ConversionFunction = (value: number) => value * 10;
export const mToCm: ConversionFunction = (value: number) => value * 100;
export const mmToCm: ConversionFunction = (value: number) => value / 10;
// Add new mm-m conversions
export const mmToM: ConversionFunction = (value: number) => value / 1000;
export const mToMm: ConversionFunction = (value: number) => value * 1000;

// Current conversions (mA, A)
export const maToA: ConversionFunction = (value: number) => value / 1000;
export const aToMa: ConversionFunction = (value: number) => value * 1000;

// Concentration conversions (mg/kg, g/kg)
export const mgkgToGkg: ConversionFunction = (value: number) => value / 1000;
export const gkgToMgkg: ConversionFunction = (value: number) => value * 1000;

// Conductivity conversions (dS/m, mS/cm)
export const dsmToMscm: ConversionFunction = (value: number) => value;
export const mscmToDsm: ConversionFunction = (value: number) => value;

// CO2 conversions (PPM, %)
export const ppmToPercent: ConversionFunction = (value: number) =>
  value / 10000;
export const percentToPpm: ConversionFunction = (value: number) =>
  value * 10000;

// Flow rate conversions (m³/h, L/h)
export const m3hToLh: ConversionFunction = (value: number) => value * 1000;
export const lhToM3h: ConversionFunction = (value: number) => value / 1000;

// Evapotranspiration conversions (mm/day, cm/day, in/day)
export const mmdayToCmday: ConversionFunction = (value: number) => value / 10;
export const mmdayToInday: ConversionFunction = (value: number) => value / 25.4;
export const cmdayToMmday: ConversionFunction = (value: number) => value * 10;
export const indayToMmday: ConversionFunction = (value: number) => value * 25.4;
