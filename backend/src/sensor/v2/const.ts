export const base64ToHex = (base64String: string, type: string = 'lower') => {
  const paddedBase64String = base64String?.padEnd(
    base64String.length + ((4 - (base64String.length % 4)) % 4),
    '=',
  );
  const buffer = Buffer.from(paddedBase64String, 'base64');

  if (type === 'lower') {
    return buffer.toString('hex').toLowerCase();
  } else {
    return buffer.toString('hex').toUpperCase();
  }
};

const hexToVersion = (hex: string) => {
  const parts = [
    parseInt(hex.substring(0, 2), 16),
    parseInt(hex.substring(2, 4), 16),
    parseInt(hex.substring(4, 6), 16),
  ];
  return parts.join('.');
};

const hexToFloat = (hex: any, beforeDigit: number, afterDigit: number) => {
  const buffer = Buffer.from(
    hex.match(/.{1,2}/g).map((byte: string) => parseInt(byte, 16)),
  );
  const floatValue = buffer.readFloatBE(0);
  const integerPart = Math.floor(floatValue);
  const fractionalPart = (floatValue - integerPart)
    .toFixed(afterDigit)
    .slice(2);
  const roundedInteger = integerPart.toString().slice(0, beforeDigit);
  return `${roundedInteger}.${fractionalPart}`;
};

const hexToDouble = (hex: any, afterDigit: number) => {
  const buffer = Buffer.from(
    hex.match(/.{1,2}/g).map((byte: string) => parseInt(byte, 16)),
  );
  const doubleValue = buffer.readDoubleBE(0);
  return doubleValue.toFixed(afterDigit);
};

// Helper function to convert hex to decimal
const hexToDecimal = (hex: any) => parseInt(hex, 16);

export function ParseNodePayload(hex: string) {
  // Convert to Hexadecimal
  const hexString = base64ToHex(hex);

  // Lengths of the segments
  const lengths = [6, 6, 8, 4, 4, 4, 8, 8, 8, 4, 8, 8, 8, 16];

  let currentIndex = 0;
  const values: any[] = [];

  // Separate the string into parts based on lengths
  lengths.forEach((length) => {
    values.push(hexString.substring(currentIndex, currentIndex + length));
    currentIndex += length;
  });
  const json = {
    firmwareVersion: hexToVersion(values[0]),
    hardwareVersion: hexToVersion(values[1]),
    epochTime: hexToDecimal(values[2]).toString(),
    nitrogen: hexToDecimal(values[3]).toString(),
    phosphorous: hexToDecimal(values[4]).toString(),
    potassium: hexToDecimal(values[5]).toString(),
    soilHumidity: hexToFloat(values[6], 2, 2).toString(),
    soilTemperature: hexToFloat(values[7], 2, 2).toString(),
    ph: hexToFloat(values[8], 1, 2).toString(),
    electricalConductivity: hexToDecimal(values[9]).toString(),
    weatherTemperature: hexToFloat(values[10], 2, 2).toString(),
    weatherHumidity: hexToFloat(values[11], 2, 2).toString(),
    co2: hexToFloat(values[12], 4, 2).toString(),
    light: hexToDouble(values[13], 2).toString(),
  };

  return json;
}

export const SensorParameterKeys = {
  soilNitrogen: 'soilNitrogen',
  soilPhosphorous: 'soilPhosphorous',
  soilPotassium: 'soilPotassium',
  soilHumidity: 'soilHumidity',
  soilTemperature: 'soilTemperature',
  soilPH: 'soilPH',
  soilEC: 'soilEC',
  weatherTemperature: 'weatherTemperature',
  weatherHumidity: 'weatherHumidity',
  co2: 'co2',
  light: 'light',
  vpd: 'vpd',
  et: 'et',
  waterTemperature: 'waterTemperature',
  waterPH: 'waterPH',
  waterEC: 'waterEC',
  avgCurrent: 'avgCurrent',
  avgVoltage: 'avgVoltage',
  activeEnergy: 'activeEnergy',
};

export const SensorParameterIds: Record<string, string> = {
  [SensorParameterKeys.soilNitrogen]: 'PMNITROGEN1',
  [SensorParameterKeys.soilPhosphorous]: 'PMPHOSPHOROUS',
  [SensorParameterKeys.soilPotassium]: 'PMPOTASSIUM',
  [SensorParameterKeys.soilHumidity]: 'PMSOILHUMID',
  [SensorParameterKeys.soilTemperature]: 'PMSOILTEMP',
  [SensorParameterKeys.soilPH]: 'PMPH1A2B3C1',
  [SensorParameterKeys.soilEC]: 'PMELE1A2B3A',
  [SensorParameterKeys.weatherTemperature]: 'PMWEATHTEMP',
  [SensorParameterKeys.weatherHumidity]: 'PMWEATHUMID',
  [SensorParameterKeys.co2]: 'PMCO21A2B3G',
  [SensorParameterKeys.light]: 'PMLIG1A2B3H',
  [SensorParameterKeys.vpd]: 'PMTEMHUMVPD',
  [SensorParameterKeys.et]: 'PMET1A2B3',
};

export const NitrogenParam = 'PMNITROGEN1';
export const PhosphorousParam = 'PMPHOSPHOROUS';
export const PotassiumParam = 'PMPOTASSIUM';
export const SoilHumidityParam = 'PMSOILHUMID';
export const SoilTemperatureParam = 'PMSOILTEMP';
export const SoilPHParam = 'PMPH1A2B3C1';
export const SoilECParam = 'PMELE1A2B3A';
export const ElectricalConductivityParam = 'PMELE1A2B3A';
export const WeatherTemperatureParam = 'PMWEATHTEMP';
export const WeatherHumidityParam = 'PMWEATHUMID';
export const Co2Param = 'PMCO21A2B3G';
export const LightParam = 'PMLIG1A2B3H';
export const VpdParam = 'PMTEMHUMVPD';
export const EtParam = 'PMET1A2B3';

export const SoilParamIds: Record<string, string> = {
  [SensorParameterKeys.soilNitrogen]: 'PMNITROGEN1',
  [SensorParameterKeys.soilPhosphorous]: 'PMPHOSPHOROUS',
  [SensorParameterKeys.soilPotassium]: 'PMPOTASSIUM',
  [SensorParameterKeys.soilHumidity]: 'PMSOILHUMID',
  [SensorParameterKeys.soilTemperature]: 'PMSOILTEMP',
  [SensorParameterKeys.soilPH]: 'PMPH1A2B3C1',
  [SensorParameterKeys.soilEC]: 'PMELE1A2B3A',
};

export const ClimateParamIds: Record<string, string> = {
  [SensorParameterKeys.weatherTemperature]: 'PMWEATHTEMP',
  [SensorParameterKeys.weatherHumidity]: 'PMWEATHUMID',
  [SensorParameterKeys.co2]: 'PMCO21A2B3G',
  [SensorParameterKeys.light]: 'PMLIG1A2B3H',
  [SensorParameterKeys.vpd]: 'PMTEMHUMVPD',
  [SensorParameterKeys.et]: 'PMET1A2B3',
};

export const WaterParamIds: Record<string, string> = {
  [SensorParameterKeys.waterTemperature]: 'PMWEATHTEMP',
  [SensorParameterKeys.waterPH]: 'PMPH1A2B3C1',
  [SensorParameterKeys.waterEC]: 'PMELE1A2B3A',
};

export const EnergyMeterParamIds: Record<string, string> = {
  [SensorParameterKeys.avgCurrent]: 'PMCURR1A2B3',
  [SensorParameterKeys.avgVoltage]: 'PMVOLT1A2B3',
  [SensorParameterKeys.activeEnergy]: 'PMENERGY123',
};
