/* eslint-disable @typescript-eslint/no-unused-vars */
// ENUMS ==============================================================
enum MenuType {
  Dosing = 'Dosing',
  Calibration = 'Calibration',
  Overrides = 'Overrides',
  Irrigation = 'Irrigation',
  AlarmConfig = 'AlarmConfig',
  Clock = 'Clock',
  ManualSW = 'ManualSW',
  System = 'System',
}

enum DosingSubMenu {
  EC1 = 'EC1',
  EC2 = 'EC2',
  EC3 = 'EC3',
  EC4 = 'EC4',
  EC5 = 'EC5',
  EC6 = 'EC6',
  ECDay = 'ECDay',
  ECNight = 'ECNight',
  pH1 = 'pH1',
  pH2 = 'pH2',
  pHSet = 'pHSet',
}

enum SystemSubMenu {
  NutrientUnit = 'NutrientUnit',
  TempUnit = 'TempUnit',
  Buzzer = 'Buzzer',
  DosingType = 'DosingType',
  DosingMode = 'DosingMode',
  ECLock = 'ECLock',
  pHLock = 'pHLock',
  Irrigation = 'Irrigation',
  StationMode = 'StationMode',
  Sampling = 'Sampling',
  Uplink = 'Uplink',
  ExtAlarm = 'ExtAlarm',
}

enum CalibrationSubMenu {
  EC = 'EC',
  pH = 'pH',
  Temperature = 'Temperature',
}

enum OverridesSubMenu {
  Dosing = 'Dosing',
  GPIO = 'GPIO',
}

enum IrrigationSubMenu {
  Schedule = 'Schedule',
  Interval = 'Interval',
}

enum AlarmConfigSubMenu {
  EC = 'EC',
  pH = 'pH',
  Temperature = 'Temperature',
  DoseCount = 'DoseCount',
  HoldTime = 'HoldTime',
}

enum ClockSubMenu {
  TimeZone = 'TimeZone',
  NTPSync = 'NTPSync',
}

enum ManualSWSubMenu {
  GPIO1 = 'GPIO1',

  GPIO2 = 'GPIO2',

  GPIO3 = 'GPIO3',

  GPIO4 = 'GPIO4',

  GPIO5 = 'GPIO5',

  GPIO6 = 'GPIO6',

  GPIO7 = 'GPIO7',

  GPIO8 = 'GPIO8',

  GPIO9 = 'GPIO9',

  GPIO10 = 'GPIO10',

  GPIO11 = 'GPIO11',

  GPIO12 = 'GPIO12',

  GPIO13 = 'GPIO13',

  GPIO14 = 'GPIO14',

  GPIO15 = 'GPIO15',

  GPIO16 = 'GPIO16',

  GPIO17 = 'GPIO17',

  GPIO18 = 'GPIO18',

  GPIO19 = 'GPIO19',

  GPIO20 = 'GPIO20',

  GPIO21 = 'GPIO21',

  GPIO22 = 'GPIO22',

  GPIO23 = 'GPIO23',

  GPIO24 = 'GPIO24',
}

enum MeasurementUnit {
  TDS = 'TDS',
  EC = 'EC',
  Celsius = '°C',
  Fahrenheit = '°F',
}

enum SwitchState {
  ON = 'ON',
  OFF = 'OFF',
}

// BASE INTERFACE =====================================================
interface BaseSettingsPayload {
  Type: 'Settings';
  Timestamp: string;
}

// SETTINGS PAYLOADS ==================================================
interface DosingSettings extends BaseSettingsPayload {
  Menu: MenuType.Dosing;
  SubMenu: DosingSubMenu;
  DoseTime?: number; // Seconds
  Interval?: number; // Minutes
  SetPoint?: number; // Float value
}

interface CalibrationSettings extends BaseSettingsPayload {
  Menu: MenuType.Calibration;
  SubMenu: CalibrationSubMenu;
  CalibrationValue: number;
}

interface OverridesSettings extends BaseSettingsPayload {
  Menu: MenuType.Overrides;
  SubMenu: OverridesSubMenu;
  State: SwitchState;
}

interface IrrigationSettings extends BaseSettingsPayload {
  Menu: MenuType.Irrigation;
  SubMenu: IrrigationSubMenu;
  StartTime?: string;
  Duration?: number; // Minutes
  Interval?: number; // Minutes
}

interface AlarmConfigSettings extends BaseSettingsPayload {
  Menu: MenuType.AlarmConfig;
  SubMenu: AlarmConfigSubMenu;
  Min?: number;
  Max?: number;
  Threshold?: number;
  HoldDuration?: number; // Minutes
}

interface ClockSettings extends BaseSettingsPayload {
  Menu: MenuType.Clock;
  SubMenu: ClockSubMenu;
  UTCOffset?: number; // Minutes
  NTPServer?: string;
}

interface ManualSWSettings extends BaseSettingsPayload {
  Menu: MenuType.ManualSW;
  SubMenu: ManualSWSubMenu;
  State: SwitchState;
}

interface SystemSettings extends BaseSettingsPayload {
  Menu: MenuType.System;
  SubMenu: SystemSubMenu;
  Unit?: MeasurementUnit;
  Interval?: number; // Minutes
  Enabled?: boolean;
  Mode?: 'Simple' | 'Proportional' | 'Sequential' | 'Simultaneous';
}

// UNION TYPE =========================================================
// eslint-disable-line @typescript-eslint/no-unused-vars
type SettingsPayload =
  | DosingSettings
  | CalibrationSettings
  | OverridesSettings
  | IrrigationSettings
  | AlarmConfigSettings
  | ClockSettings
  | ManualSWSettings
  | SystemSettings;

// EXAMPLE USAGE ======================================================
// eslint-disable-line @typescript-eslint/no-unused-vars
const systemConfig: SystemSettings = {
  Type: 'Settings',
  Menu: MenuType.System,
  SubMenu: SystemSubMenu.NutrientUnit,
  Unit: MeasurementUnit.TDS,
  Timestamp: '2024-05-22T08:34:24.000Z',
};

// eslint-disable-line @typescript-eslint/no-unused-vars
const dosingConfig: DosingSettings = {
  Type: 'Settings',
  Menu: MenuType.Dosing,
  SubMenu: DosingSubMenu.EC1,
  DoseTime: 30,
  Interval: 120,
  Timestamp: '2024-05-22T08:34:24.000Z',
};

// eslint-disable-line @typescript-eslint/no-unused-vars
const alarmConfig: AlarmConfigSettings = {
  Type: 'Settings',
  Menu: MenuType.AlarmConfig,
  SubMenu: AlarmConfigSubMenu.Temperature,
  Min: 10,
  Max: 35,
  Timestamp: '2024-05-22T08:34:24.000Z',
};
