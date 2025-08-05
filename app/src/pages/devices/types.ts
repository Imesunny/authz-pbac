import { getTranslation } from "@/translation/i18n";
import { Sensor } from "../polyhouse/types";
import {
  AirCirculationFan,
  AirConditioner,
  CoolingPad,
  EnergryMeter,
  ExhaustFan,
  FoggingPump,
  IrrigationPump,
  IrrigationStation,
  LedGrowLight,
  ROPump,
  SamplePotPump,
  ShadeNetMotor,
  ValveIcon,
  WaterChiller,
} from "@/assets/images";
import RotatingWaterPump from "../polyhouse/polyhouseDetails/Components/controls/waterPump/waterPump";
import RotatingFan from "../polyhouse/polyhouseDetails/Components/controls/fan/rotatingFan";
import GlowingLedTubeLight from "../polyhouse/polyhouseDetails/Components/controls/ledTubelight/ledTubeLight";

export enum ZoneType {
  POLYHOUSE = "POLYHOUSE",
  ZONE = "ZONE",
  NURSERY = "NURSERY",
  FARM = "FARM",
}

export interface Rule {
  ruleId: string;

  name: string;

  farmId: string;

  polyhouseId: string;

  conditions: any;

  isActive: boolean;

  actions: any;
}

export interface Ble {
  pin: string;
  appGoogle: string;
  appIOS: string;
}
export interface Device {
  id: string;
  deviceName: string;
  version: string;
  status: string;
  description: string;
  createdAt: string;
  organisationId: string;
  updatedAt: string;
  type: string;
  skus: string[];
  installationDetails: any | null;
  manufacturingDetails: {
    manufacturer: string;
    serialNumber: string;
    manufacturedDate: number;
  };
  networkDevice: {
    devEUI: string;
    firmwareVersion: string;
    hardwareVersion: string;
    version: string;
    lastSeenAt: any;
    status: string;
    joinEUI: string;
    appKey: string;
    OTAPin: string;
    ble: Ble;
    atPin: string;
  };
  location: any;
  zone: {
    name: string;
    type: ZoneType;
    zoneId: string;
    polyhouseId: string;
  };
  sensors: Sensor[] | null;
  settings: any;
  specification?: { [k: string]: string } | null;
  isExternalDosingPresent?: boolean;
}

export enum TimeZoneEnum {
  UTC = "UTC",
  IST = "Asia/Kolkata",
  EST = "America/New_York",
  CST = "America/Chicago",
  PST = "America/Los_Angeles",
  MST = "America/Denver",
  GMT = "Europe/London",
  CET = "Europe/Paris",
  JST = "Asia/Tokyo",
  AEST = "Australia/Sydney",
}

export const timeZoneOptions = Object.entries(TimeZoneEnum).map(
  ([label, value]) => ({
    label: value + ` (${label})`,
    value,
  })
);

export enum ActionType {
  NOTIFICATION = "NOTIFICATION",
  AUTOMATION = "AUTOMATION",
}
export enum dosingModeType {
  sequential = "SEQUENTIAL",
  simultaneous = "SIMULTANEOUS",
}

export const dosingModeOptions = [
  {
    value: dosingModeType.sequential,
    label: getTranslation("device.sequential"),
  },
  {
    value: dosingModeType.simultaneous,
    label: getTranslation("device.simultaneous"),
  },
];

export enum status {
  enabled = "ENABLED",
  disable = "DISABLE",
}

export const statusOptions = [
  { value: status.enabled, label: getTranslation("device.enabled") },
  { value: status.disable, label: getTranslation("device.disabled") },
];

export enum nutrientType {
  ec = "EC",
  phLow = "PH_LOW",
  phUp = "PH_UP",
}

export const nutrientTypeOptions = [
  { value: nutrientType.ec, label: getTranslation("device.ec") },
  { value: nutrientType.phLow, label: getTranslation("device.phLow") },
  { value: nutrientType.phUp, label: getTranslation("device.phHigh") },
];

export enum nutrientUnit {
  ec = "EC",
  tds = "TDS",
}

export const nutrientUnitOptions = [
  { value: nutrientUnit.ec, label: getTranslation("device.ec") },
  { value: nutrientUnit.tds, label: getTranslation("device.tds") },
];

export enum temperatureUnit {
  fahrenheit = "FAHRENHEIT",
  celsius = "CELSIUS",
}

export const temperatureUnitOptions = [
  {
    value: temperatureUnit.fahrenheit,
    label: getTranslation("device.fahrenheit"),
  },
  { value: temperatureUnit.celsius, label: getTranslation("device.celsius") },
];

export enum dosingType {
  simple = "SIMPLE",
  proportional = "PROPORTIONAL",
}

export const dosingTypeOptions = [
  { value: dosingType.simple, label: getTranslation("device.simple") },
  {
    value: dosingType.proportional,
    label: getTranslation("device.proportional"),
  },
];

export enum stationMode {
  independent = "INDEPENDENT",
  sequential = "SEQUENTIAL",
}

export const stationModeOptions = [
  {
    value: stationMode.independent,
    label: getTranslation("device.independent"),
  },
  { value: stationMode.sequential, label: getTranslation("device.sequential") },
];

export const equipmentMap = {
  0: "Irrigation Pump",
  1: "Irrigation Station",
  2: "Fogging Pump",
  3: "Air Circulation Fan",
  4: "Exhaust Fan",
  5: "Cooling Pad Motor",
  6: "Shade Net Motor",
  7: "Water Chiller",
  8: "Energy Meter",
  9: "Sample Pot Pump",
  10: "RO Pump",
  11: "LED Light Grow Light",
  12: "Air Conditioner",
  13: "Solenoid valve",
} as const;

export const equipmentOptions = [
  { label: equipmentMap[0], value: 0 },
  { label: equipmentMap[1], value: 1 },
  { label: equipmentMap[2], value: 2 },
  { label: equipmentMap[3], value: 3 },
  { label: equipmentMap[4], value: 4 },
  { label: equipmentMap[5], value: 5 },
  { label: equipmentMap[6], value: 6 },
  { label: equipmentMap[7], value: 7 },
  { label: equipmentMap[8], value: 8 },
  { label: equipmentMap[9], value: 9 },
  { label: equipmentMap[10], value: 10 },
  { label: equipmentMap[11], value: 11 },
  { label: equipmentMap[12], value: 12 },
  { label: equipmentMap[13], value: 13 },
];

export const equipmentList = [
  "Irrigation Pump",
  "Irrigation Station",
  "Fogging Pump",
  "Air Circulation Fan",
  "Exhaust Fan",
  "Cooling Pad Motor",
  "Shade Net Motor",
  "Water Chiller",
  "Energy Meter",
  "Sample Pot Pump",
  "RO Pump",
  "LED Light Grow Light",
  "Air Conditioner",
];

export const GPIOIcon = {
  0: IrrigationPump,
  1: IrrigationStation,
  2: FoggingPump,
  3: AirCirculationFan,
  4: ExhaustFan,
  5: CoolingPad,
  6: ShadeNetMotor,
  7: WaterChiller,
  8: EnergryMeter,
  9: SamplePotPump,
  10: ROPump,
  11: LedGrowLight,
  12: AirConditioner,
  13: ValveIcon,
};

export const ComponentRender = {
  0: RotatingWaterPump,
  3: RotatingFan,
  11: GlowingLedTubeLight,
};
