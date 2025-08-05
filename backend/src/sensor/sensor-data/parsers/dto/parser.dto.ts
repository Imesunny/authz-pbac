import { DeviceType } from '@farm/dto/device.v2.dto';
import { float } from 'aws-sdk/clients/cloudfront';
import { Expose } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class DoseDataPayloadDTO {
  @IsEnum(DeviceType)
  @Expose()
  deviceType: DeviceType;

  @IsString()
  @Expose()
  type: string;

  @IsNumber()
  @Expose()
  waterPH: number;

  @IsNumber()
  @Expose()
  waterEC: number;

  @IsNumber()
  @Expose()
  waterTemperature: number;

  @IsNumber()
  @Expose()
  timestamp: number;

  @Expose()
  activeGPIOs: number[];

  @Expose()
  avgCurrent: float;
  @Expose()
  avgVoltage: float;

  @Expose()
  activeEnergy: float;
}

export class DoseBootPayloadDTO {
  @IsString()
  @Expose()
  firmwareVersion: string;

  @IsString()
  @Expose()
  hardwareVersion: string;

  @IsString()
  @Expose()
  type: string;

  @IsNumber()
  @Expose()
  timestamp: number;
}

export class DosingMenuPayloadDTO {
  @IsString()
  @Expose()
  menu: string;

  @IsString()
  @Expose()
  subMenu: string;

  @IsString()
  @Expose()
  doseChannel: string;

  @IsOptional()
  @IsNumber()
  @Expose()
  doseTime?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  doseInterval?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  value?: number;

  @IsNumber()
  @Expose()
  timestamp: number;
}

export class CalibrationMenuPayloadDTO {
  @IsString()
  @Expose()
  menu: string;

  @IsString()
  @Expose()
  subMenu: string;

  @IsNumber()
  @Expose()
  calibrationValue: number;

  @IsNumber()
  @Expose()
  timestamp: number;
}

export class AlarmMenuPayloadDTO {
  @IsString()
  @Expose()
  menu: string;

  @IsString()
  @Expose()
  subMenu: string;

  @IsOptional()
  @Expose()
  alarmStatus?: string;

  @IsOptional()
  @IsNumber()
  @Expose()
  minValue?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  maxValue?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  doseCountMaxValue?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  alarmHoldTime?: number;

  @IsNumber()
  @Expose()
  timestamp: number;
}

export class DoseAlarmPayloadDTO {
  @IsString()
  @Expose()
  subType: string;

  @IsString()
  @Expose()
  alarmType: string;

  @IsString()
  @Expose()
  type: string;

  @IsNumber()
  @Expose()
  timestamp: number;

  @IsNumber()
  @Expose()
  alarmHoldTime: number;

  @IsNumber()
  @Expose()
  minValue: number;

  @IsNumber()
  @Expose()
  maxValue: number;
}

export class ConfigureMenuPayloadDTO {
  @IsString()
  @Expose()
  menu: string;

  @IsString()
  @Expose()
  subMenu: string;

  @IsOptional()
  @IsNumber()
  @Expose()
  offlineLogTime?: number;

  @IsOptional()
  @IsString()
  @Expose()
  nutrientUnit?: string;

  @IsOptional()
  @IsString()
  @Expose()
  temperatureUnit?: string;

  @IsOptional()
  @IsString()
  @Expose()
  buzzerStatus?: string;

  @IsOptional()
  @IsString()
  @Expose()
  dosingType?: string;

  @IsOptional()
  @IsString()
  @Expose()
  dosingMode?: string;

  @IsOptional()
  @IsString()
  @Expose()
  ecLockout?: boolean;

  @IsOptional()
  @IsString()
  @Expose()
  phLockout?: boolean;

  @IsOptional()
  @IsString()
  @Expose()
  irrigationStatus?: boolean;

  @IsOptional()
  @IsString()
  @Expose()
  stationMode?: string;

  @IsOptional()
  @IsNumber()
  @Expose()
  samplingInterval?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  uplinkInterval?: number;

  @IsOptional()
  @IsString()
  @Expose()
  externalAlarm?: boolean;

  @IsOptional()
  @IsNumber()
  @Expose()
  dayStartHour?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  dayStartMinute?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  dayStartSecond?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  nightStartHour?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  nightStartMinute?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  nightStartSecond?: number;

  @IsNumber()
  @Expose()
  timestamp: number;
}

export class GpioSettingsPayloadDTO {
  @IsString()
  @Expose()
  menu: string; // Fixed value "08" for Configure Menu

  @IsString()
  @Expose()
  gpio: string;

  @IsString()
  @Expose()
  subMenu: string; // e.g., "14" for GPIO1, "15" for GPIO2, etc.

  @IsNumber()
  @Expose()
  componentId: number; // Icon value, e.g., "00" for Irrigation Pump

  @IsString()
  @Expose()
  channelName: string; // Channel name (hex string, max 5 char)

  @IsString()
  @Expose()
  gpioStatus: string; // "01" for Enable, "00" for Disable

  @IsNumber()
  @Expose()
  setTimeHour: number; // Set Time Hour (uint8)

  @IsNumber()
  @Expose()
  setTimeMinute: number; // Set Time Minute (uint8)

  @IsNumber()
  @Expose()
  setTimeSecond: number; // Set Time Second (uint8)

  @IsNumber()
  @Expose()
  resetTimeHour: number; // Reset Time Hour (uint8)

  @IsNumber()
  @Expose()
  resetTimeMinute: number; // Reset Time Minute (uint8)

  @IsNumber()
  @Expose()
  resetTimeSecond: number; // Reset Time Second (uint8)

  @IsNumber()
  @Expose()
  timestamp: number; // Epoch Time (uint32)
}

export class DosingSettingsPayloadDTO {
  @IsString()
  @Expose()
  menu: string; // Fixed value "08" for Configure Settings

  @IsString()
  @Expose()
  subMenu: string; // e.g., "0E" for Dosing Channel 1, "0F" for Dosing Channel 2, etc.

  @IsString()
  @Expose()
  nutrientType: string; // Dose Channel Icon (e.g., "00" for EC)

  @IsString()
  @Expose()
  channelName: string; // Channel Name as a hex string (max 5 characters)

  @IsString()
  @Expose()
  channelStatus: string; // "01" for Enable, "00" for Disable

  @IsNumber()
  @Expose()
  timestamp: number; // Epoch Time (uint32)
}

export class ScreenLockSettingsPayloadDTO {
  @IsString()
  @Expose()
  menu: string; // Fixed value "0A" for Screen Lock Settings

  @IsString()
  @Expose()
  value: string; // "01" for Lock Screen, "02" for Unlock Screen

  @IsNumber()
  @Expose()
  timestamp: number; // Epoch Time (uint32)
}

export class PinSettingsPayloadDTO {
  @IsString()
  @Expose()
  pinSetting: string; // Fixed value "26" for Pin Setting payload

  @IsString()
  @Expose()
  menu: string; // Fixed value "09" for Pin Settings menu

  @IsString()
  @Expose()
  subMenu: string;
  // "01" for Add New Pin,
  // "02" for Update Pin

  // For Add New Pin scenario
  @IsOptional()
  @IsString()
  @Expose()
  pin?: string; // 6-character PIN value in hex (e.g., "313233343536")

  // For Update Pin scenario
  @IsOptional()
  @IsString()
  @Expose()
  oldPin?: string; // 6-character old PIN value in hex

  @IsOptional()
  @IsString()
  @Expose()
  newPin?: string; // 6-character new PIN value in hex

  @IsNumber()
  @Expose()
  timestamp: number; // Epoch Time (uint32)
}

export class TaskCompletePayloadDTO {
  @IsString()
  @Expose()
  deviceType: string;

  @IsString()
  @Expose()
  menu: string;

  @IsString()
  @Expose()
  dosingType: string; // "00" indicating dosing type; for example, "00" for Simple or "00" for Proportional (as per document)

  @IsString()
  @Expose()
  dosingMode: string; // Fixed value "00" for Sequence mode

  @IsString()
  @Expose()
  taskType: string; // "01" for EC Task, "02" for PH Task

  // Optional sub-task type (only applicable for EC Task in Simple Dosing)
  @IsOptional()
  @IsString()
  @Expose()
  subTaskType?: string; // e.g., "01" for EC Day Task, "02" for EC Night Task

  // For Simple Dosing tasks, a maximum dose count is provided (uint16)
  @IsOptional()
  @IsNumber()
  @Expose()
  maxDoseCount?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  phSetPoint?: number;

  @IsOptional()
  @IsNumber()
  @Expose()
  ecSetPoint?: number;

  // For Proportional Dosing tasks, a set point value (float) is provided instead
  @IsOptional()
  @IsNumber()
  @Expose()
  setPoint?: number;

  @IsNumber()
  @Expose()
  timestamp: number; // Epoch Time (uint32)
}

export class HeartbeatPayloadDTO {
  @IsString()
  @Expose()
  deviceType: string;

  @IsNumber()
  @Expose()
  waterEC: number; // Float value (µS/cm)

  @IsNumber()
  @Expose()
  waterPH: number; // Float value

  @IsNumber()
  @Expose()
  waterTemperature: number; // Float value (°C)

  @IsNumber()
  @Expose()
  gpioStatus: number[]; // uint32 representing GPIO status

  @Expose()
  errorStatus: string[]; // uint16 representing Error Status

  @IsNumber()
  @Expose()
  timestamp: number; // Epoch Time (uint32)
}

export class DoseSettingsPayloadDTO {
  @IsNumber()
  @Expose()
  timestamp: number;

  @IsNumber()
  @Expose()
  value: number;

  @Expose()
  @IsNumber()
  doseTime: number;

  @Expose()
  @IsNumber()
  interval: number;

  @Expose()
  @IsNumber()
  channelNumber: number;

  @IsString()
  @Expose()
  menu: string;

  @IsString()
  @Expose()
  subMenu: string;

  @IsString()
  @Expose()
  type: string;

  @IsString()
  @Expose()
  nutrientType: string;

  @IsNumber()
  @Expose()
  holdTime: number;

  @IsString()
  gpioKey: string;

  @IsString()
  gpioStatus: string;

  @IsString()
  gpioActive: boolean;

  @IsBoolean()
  buzzerStatus?: boolean;

  @IsString()
  dosingType?: string;

  @IsString()
  dosingMode?: string;

  @IsBoolean()
  ecLockout?: boolean;

  @IsBoolean()
  phLockout?: boolean;

  @IsNumber()
  offlogTime?: number;

  @IsNumber()
  uplinkInterval?: number;

  @IsString()
  dateFormat?: string;

  @IsString()
  irrigationStatus?: boolean;

  @IsString()
  stationMode?: string;

  @IsBoolean()
  samplingIntervalStatus?: boolean;

  @IsNumber()
  samplingInterval?: number;

  @IsString()
  temperatureUnit?: string;

  @IsString()
  nutrientUnit?: string;

  @IsBoolean()
  externalAlarm?: boolean;
}
class Measurement {
  @Expose()
  measurementValue: number;
  @Expose()
  measurementId: string;
  @Expose()
  type: string;
}
export class SystemInfo {
  @Expose()
  batteryLevel: number;
  @Expose()
  hardwareVersion?: string;
  @Expose()
  firmwareVersion?: string;
  @Expose()
  measureInterval?: number; // in seconds
  @Expose()
  gpsInterval?: number; // in seconds (reserved)
}
export class ErrorInfo {
  @Expose()
  measurementId: string;
  @Expose()
  type: string;
  @Expose()
  errCode: string;
  @Expose()
  descZh: string;
}
export class WeatherStationPayloadDTO {
  @Expose()
  deviceType: string;
  @Expose()
  err: number;
  @Expose()
  payload: string;
  @Expose()
  valid: boolean;
  @Expose()
  messages: Array<
    Measurement[] | SystemInfo | ErrorInfo | { [key: string]: number | string } // For generic key-value pairs
  >;
}
