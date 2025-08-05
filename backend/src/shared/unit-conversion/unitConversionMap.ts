import {
  m3ToLiter,
  m3ToMilliliter,
  m3ToCubicCm,
  m3ToCubicDm,
  literToM3,
  literToMilliliter,
  literToCubicCm,
  literToCubicDm,

  // Voltage conversion imports
  vToMv,
  vToKv,
  mvToV,
  kvToV,

  // Energy conversion imports
  kwhToWh,
  kwhToMwh,
  kwhToJ,
  whToKwh,
  mwhToKwh,
  jToKwh,

  // Temperature conversion imports
  celsiusToFahrenheit,
  celsiusToKelvin,
  fahrenheitToCelsius,
  kelvinToCelsius,

  // Wind speed conversion imports
  kmhrToMs,
  kmhrToMph,
  kmhrToKnots,
  msToKmhr,
  mphToKmhr,
  knotsToKmhr,

  // Rainfall conversion imports
  mmhToInh,
  mmhToCmh,
  inhToMmh,
  cmhToMmh,

  // Pressure conversion imports
  hpaToBar,
  hpaToKpa,
  barToHpa,
  barToKpa,
  kpaToHpa,
  kpaToBar,

  // Length/Depth conversion imports
  cmToM,
  cmToMm,
  mToCm,
  mmToCm,
  mToMm,
  mmToM,

  // Current conversion imports
  maToA,
  aToMa,

  // Concentration conversion imports
  mgkgToGkg,
  gkgToMgkg,

  // Conductivity conversion imports
  dsmToMscm,
  mscmToDsm,

  // CO2 conversion imports
  ppmToPercent,
  percentToPpm,

  // Flow rate conversion imports
  m3hToLh,
  lhToM3h,

  // Evapotranspiration conversion imports
  mmdayToCmday,
  mmdayToInday,
  cmdayToMmday,
  indayToMmday,
  ConversionFunction,
} from './unitConversionFunction';

// Map of unit conversions with their corresponding conversion functions
export const unitConversionMap: Record<
  string,
  Record<string, ConversionFunction>
> = {
  'm³': {
    l: m3ToLiter,
    ml: m3ToMilliliter,
    'cm³': m3ToCubicCm,
    'dm³': m3ToCubicDm,
  },
  l: {
    'm³': literToM3,
    ml: literToMilliliter,
    'cm³': literToCubicCm,
    'dm³': literToCubicDm,
  },

  // Voltage conversions
  V: {
    mV: vToMv,
    kV: vToKv,
  },
  mV: {
    V: mvToV,
  },
  kV: {
    V: kvToV,
  },

  // Energy conversions
  kWh: {
    Wh: kwhToWh,
    MWh: kwhToMwh,
    J: kwhToJ,
  },
  Wh: {
    kWh: whToKwh,
  },
  MWh: {
    kWh: mwhToKwh,
  },
  J: {
    kWh: jToKwh,
  },

  // Temperature conversions
  '°C': {
    '°F': celsiusToFahrenheit,
    K: celsiusToKelvin,
  },
  Celsius: {
    '°F': celsiusToFahrenheit,
    K: celsiusToKelvin,
  },
  '°F': {
    '°C': fahrenheitToCelsius,
  },
  K: {
    '°C': kelvinToCelsius,
  },

  // Wind speed conversions
  'km/hr': {
    'm/s': kmhrToMs,
    mph: kmhrToMph,
    knots: kmhrToKnots,
  },
  'm/s': {
    'km/hr': msToKmhr,
  },
  mph: {
    'km/hr': mphToKmhr,
  },
  knots: {
    'km/hr': knotsToKmhr,
  },

  // Rainfall intensity conversions
  'mm/h': {
    'in/h': mmhToInh,
    'cm/h': mmhToCmh,
  },
  'in/h': {
    'mm/h': inhToMmh,
  },
  'cm/h': {
    'mm/h': cmhToMmh,
  },

  // Pressure conversions
  hPa: {
    bar: hpaToBar,
    kPa: hpaToKpa,
  },
  bar: {
    hPa: barToHpa,
    kPa: barToKpa,
  },
  kPa: {
    hPa: kpaToHpa,
    bar: kpaToBar,
  },

  // Length/Depth conversions
  cm: {
    m: cmToM,
    mm: cmToMm,
  },
  m: {
    cm: mToCm,
    mm: mToMm, // Add meter to millimeter conversion
  },
  mm: {
    cm: mmToCm,
    m: mmToM, // Add millimeter to meter conversion
  },

  // Current conversions
  mA: {
    A: maToA,
  },
  A: {
    mA: aToMa,
  },

  // Concentration conversions
  'mg/kg': {
    'g/kg': mgkgToGkg,
  },
  'g/kg': {
    'mg/kg': gkgToMgkg,
  },

  // Conductivity conversions
  'dS/m': {
    'mS/cm': dsmToMscm,
  },
  'mS/cm': {
    'dS/m': mscmToDsm,
  },

  // CO2 conversions
  PPM: {
    '%': ppmToPercent,
  },
  '%': {
    PPM: percentToPpm,
  },

  // Flow rate conversions
  'm³/h': {
    'L/h': m3hToLh,
  },
  'L/h': {
    'm³/h': lhToM3h,
  },

  // Evapotranspiration conversions
  'mm/day': {
    'cm/day': mmdayToCmday,
    'in/day': mmdayToInday,
  },
  'cm/day': {
    'mm/day': cmdayToMmday,
  },
  'in/day': {
    'mm/day': indayToMmday,
  },
};
