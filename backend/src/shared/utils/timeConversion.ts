const timeUnitToMilliseconds: {
  [key: string]: number;
} = {
  MINUTES: 60000,
  HOURS: 3600000,
  DAYS: 86400000,
};

export const timeConversion = (time: number, unit: string): number => {
  return time * timeUnitToMilliseconds[unit];
};

export const timeConversionToSeconds = (time: number, unit: string): number => {
  return (time * timeUnitToMilliseconds[unit]) / 1000;
};
