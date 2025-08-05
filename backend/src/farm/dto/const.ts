export enum GPIOKeys {
  gpio1 = 'gpio1',
  gpio2 = 'gpio2',
  gpio3 = 'gpio3',
  gpio4 = 'gpio4',
  gpio5 = 'gpio5',
  gpio6 = 'gpio6',
  gpio7 = 'gpio7',
  gpio8 = 'gpio8',
  gpio9 = 'gpio9',
  gpio10 = 'gpio10',
  gpio11 = 'gpio11',
  gpio12 = 'gpio12',
  gpio13 = 'gpio13',
  gpio14 = 'gpio14',
  gpio15 = 'gpio15',
  gpio16 = 'gpio16',
  gpio17 = 'gpio17',
  gpio18 = 'gpio18',
  gpio19 = 'gpio19',
  gpio20 = 'gpio20',
  gpio21 = 'gpio21',
  gpio22 = 'gpio22',
  gpio23 = 'gpio23',
  gpio24 = 'gpio24',
}

export enum DosingKey {
  DOSING_KEY_1 = 'dosing1',
  DOSING_KEY_2 = 'dosing2',
  DOSING_KEY_3 = 'dosing3',
  DOSING_KEY_4 = 'dosing4',
  DOSING_KEY_5 = 'dosing5',
  DOSING_KEY_6 = 'dosing6',
}

export enum AreaType {
  POLYHOUSE = 'POLYHOUSE',
  ZONE = 'ZONE',
  NURSERY = 'NURSERY',
  FARM = 'FARM',
}

export enum DosingCommonStatus {
  'ENABLED' = 'ENABLED',
  'DISABLED' = 'DISABLED',
}

export enum TemperatureUnit {
  CELSIUS = 'CELSIUS',
  FAHRENHEIT = 'FAHRENHEIT',
}

export enum NutrientType {
  EC = 'EC',
  TDS = 'TDS',
}

export enum DosingType {
  SIMPLE = 'SIMPLE',
  PROPORTIONAL = 'PROPORTIONAL',
}

export enum DosingMode {
  SEQUENTIAL = 'SEQUENTIAL',
  SIMULTANEOUS = 'SIMULTANEOUS',
}

export enum StationMode {
  SEQUENTIAL = 'SEQUENTIAL',
  INDEPENDENT = 'INDEPENDENT',
}
export enum GPIOHistoryType {
  SWITCH = 'SWITCH',
  SCHEDULE = 'SCHEDULE',
}

export const NameRegex = /^[a-zA-Z0-9\u0600-\u06FF\u0900-\u097F\s()._&/-]+$/;
export const gpioNumberToGpioKeyMap: Record<number, string> = {
  1: 'gpio1',
  2: 'gpio2',
  3: 'gpio3',
  4: 'gpio4',
  5: 'gpio5',
  6: 'gpio6',
  7: 'gpio7',
  8: 'gpio8',
  9: 'gpio9',
  10: 'gpio10',
  11: 'gpio11',
  12: 'gpio12',
  13: 'gpio13',
  14: 'gpio14',
  15: 'gpio15',
  16: 'gpio16',
  17: 'gpio17',
  18: 'gpio18',
  19: 'gpio19',
  20: 'gpio20',
  21: 'gpio21',
  22: 'gpio22',
  23: 'gpio23',
  24: 'gpio24',
};
