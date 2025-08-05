import { DosingKey, GPIOKeys } from '@farm/dto/const';

export const DoseOperationTypes = {
  BOOT: 'BOOT',
  HEARTBEAT: 'HEARTBEAT',
  ALARM: 'ALARM',
  SETTINGS: 'SETTINGS',
  ERROR: 'ERROR',
  ACKNOWLEDGEMENT: 'ACKNOWLEDGEMENT',
} as const;

export const DoseAlarmSubTypes = {
  EC: 'EC_ALARM',
  PH: 'PH_ALARM',
  DOSE_COUNT: 'DOSE_COUNT_ALARM',
  TEMPERATURE: 'TEMPERATURE_ALARM',
  ALARM_HOLD_TIME: 'ALARM_HOLD_TIME',
};

export const DoseUplinkMenus = {
  DOSING: 'DOSING',
  CALIBRATION: 'CALIBRATION',
  OVERRIDES: 'OVERRIDES',
  IRRIGATION: 'IRRIGATION',
  ALARM: 'ALARM',
  CLOCK_SETTINGS: 'CLOCK_SETTINGS',
  MANUAL_SW: 'MANUAL_SW',
  CONFIGURE: 'CONFIGURE',
};

export const DoseUplinkDosingSubMenu = {
  DOSE_TIME: 'DOSE_TIME',
  PH_SET_POINT: 'PH_SET_POINT',
  EC_DAY_SET_POINT: 'EC_DAY_SET_POINT',
  EC_NIGHT_SET_POINT: 'EC_NIGHT_SET_POINT',
};

export const DoseUplinkManualSWSubMenu = {
  GPIO_SETTINGS: 'GPIO_SETTINGS',
};

export const DoseUplinkConfigSubMenu = {
  OFFLINE_LOG_TIME: 'OFFLINE_LOG_TIME',
  NUTRIENT_UNIT: 'NUTRIENT_UNIT',
  TEMP_UNIT: 'TEMPERATURE_UNIT',
  BUZZER_SETTINGS: 'BUZZER_SETTINGS',
  DOSING_TYPE: 'DOSING_TYPE',
  DOSING_MODE: 'DOSING_MODE',
  EC_LOCKOUT: 'EC_LOCKOUT',
  PH_LOCKOUT: 'PH_LOCKOUT',
  IRRIGATION_STATUS: 'IRRIGATION_STATUS',
  STATION_MODE: 'STATION_MODE',
  SAMPLING_INTERVAL: 'SAMPLING_INTERVAL',
  UPLINK_INTERVAL: 'UPLINK_INTERVAL',

  EXTERNAL_ALARM: 'EXTERNAL_ALARM',

  EC_DAY_NIGHT_TIME: 'EC_DAY_NIGHT_TIME',

  DOSING_1: DosingKey.DOSING_KEY_1,
  DOSING_2: DosingKey.DOSING_KEY_2,
  DOSING_3: DosingKey.DOSING_KEY_3,
  DOSING_4: DosingKey.DOSING_KEY_4,
  DOSING_5: DosingKey.DOSING_KEY_5,
  DOSING_6: DosingKey.DOSING_KEY_6,

  GPIO_1: GPIOKeys.gpio1,
  GPIO_2: GPIOKeys.gpio2,
  GPIO_3: GPIOKeys.gpio3,
  GPIO_4: GPIOKeys.gpio4,
  GPIO_5: GPIOKeys.gpio5,
  GPIO_6: GPIOKeys.gpio6,
  GPIO_7: GPIOKeys.gpio7,
  GPIO_8: GPIOKeys.gpio8,
  GPIO_9: GPIOKeys.gpio9,
  GPIO_10: GPIOKeys.gpio10,
  GPIO_11: GPIOKeys.gpio11,
  GPIO_12: GPIOKeys.gpio12,
  GPIO_13: GPIOKeys.gpio13,
  GPIO_14: GPIOKeys.gpio14,
  GPIO_15: GPIOKeys.gpio15,
  GPIO_16: GPIOKeys.gpio16,
  GPIO_17: GPIOKeys.gpio17,
  GPIO_18: GPIOKeys.gpio18,
  GPIO_19: GPIOKeys.gpio19,
  GPIO_20: GPIOKeys.gpio20,
  GPIO_21: GPIOKeys.gpio21,
  GPIO_22: GPIOKeys.gpio22,
  GPIO_23: GPIOKeys.gpio23,
  GPIO_24: GPIOKeys.gpio24,
};

export const DoseUplinkDosingChannelKeyMap: Record<string, string> = {
  '1': 'dosing1',
  '2': 'dosing2',
  '3': 'dosing3',
  '4': 'dosing4',
  '5': 'dosing5',
  '6': 'dosing6',
};

export const DoseUplinkGPIOsKeyMap: Record<string, string> = {
  [GPIOKeys.gpio1]: 'gpio1',
  [GPIOKeys.gpio2]: 'gpio2',
  [GPIOKeys.gpio3]: 'gpio3',
  [GPIOKeys.gpio4]: 'gpio4',
  [GPIOKeys.gpio5]: 'gpio5',
  [GPIOKeys.gpio6]: 'gpio6',
  [GPIOKeys.gpio7]: 'gpio7',
  [GPIOKeys.gpio8]: 'gpio8',
  [GPIOKeys.gpio9]: 'gpio9',
  [GPIOKeys.gpio10]: 'gpio10',
  [GPIOKeys.gpio11]: 'gpio11',
  [GPIOKeys.gpio12]: 'gpio12',
  [GPIOKeys.gpio13]: 'gpio13',
  [GPIOKeys.gpio14]: 'gpio14',
  [GPIOKeys.gpio15]: 'gpio15',
  [GPIOKeys.gpio16]: 'gpio16',
  [GPIOKeys.gpio17]: 'gpio17',
  [GPIOKeys.gpio18]: 'gpio18',
  [GPIOKeys.gpio19]: 'gpio19',
  [GPIOKeys.gpio20]: 'gpio20',
  [GPIOKeys.gpio21]: 'gpio21',
  [GPIOKeys.gpio22]: 'gpio22',
  [GPIOKeys.gpio23]: 'gpio23',
  [GPIOKeys.gpio24]: 'gpio24',
};

export const DoseNutrientType = {
  EC: 'EC',
  PH: 'PH',
};

export const TaskType = {
  EC: 'EC',
  PH: 'PH',
  EC_NIGHT: 'EC_NIGHT',
  EC_DAY: 'EC_DAY',
};
