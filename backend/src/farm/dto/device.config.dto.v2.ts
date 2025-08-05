import {
  IsNumber,
  IsString,
  IsOptional,
  IsEnum,
  IsBoolean,
  ValidateNested,
} from 'class-validator';
import { TimeZoneEnum } from '@farm/device/const';
import { AreaType, GPIOKeys } from './const';
import { ControlDTO, CreateControlDTO, UpdateControlDTO } from './control.dto';
import { Types } from 'mongoose';
import { Type } from 'class-transformer';
import { DownlinkCommandQueueItem } from '@shared/chirp-stack/chirp-stack-queue/entity/command.queueItem.entity';
import { DeviceConfiguration } from '@farm/entity/device.config.entity.v2';
import { ControlDocument } from '@farm/entity/controls.entity';

export class AlarmPropertiesDto {
  @IsString()
  status?: string;

  @IsNumber()
  min?: number;

  @IsNumber()
  max?: number;
}

export class ChannelDTO {
  @IsString()
  nutrientType?: string;

  @IsString()
  label?: string;

  @IsString()
  status?: string;
  @IsNumber()
  time?: number;

  @IsNumber()
  interval?: number;
}
export class ChannelDosingDTO {
  @IsNumber()
  time: number;

  @IsNumber()
  interval: number;

  @IsString()
  nutrientType: string;
}

export class ChannelResponseDTO {
  nutrientType: string;
  label: string;
  status: string;
  time: number;
  interval: number;
}

export class DosingDTO {
  channels?: Record<string, ChannelDTO>;
  EC?: {
    daySetPoint?: number;
    nightSetPoint?: number;
  };
  PH?: {
    setPoint?: number;
  };
}

export class CalibrationDTO {
  EC?: number;
  PH?: number;
}

export class DosingResponseDTO {
  channels: Record<string, ChannelResponseDTO>;
  EC: {
    daySetPoint: number;
    nightSetPoint: number;
  };
  PH: {
    setPoint: number;
  };
}

export class IrrigationStationDTO {
  duration: string;
  interval: string;

  @IsString()
  status: string;

  @IsString()
  mode: string;
}

// export class GpioDtos {
//   [key: string]: GpioDto;
// }

export class IrrigationStationDTOs {
  [key: string]: IrrigationStationDTO;
}

export class GPIOScheduleDTO {
  @IsString()
  startTime: string;

  @IsString()
  endTime: string;
}

export class GPIOControlDTO {
  active: boolean;
  componentId: number;
  areaType: AreaType;
  areaId: string;
  farmId: string;
  polyhouseId: string;
}
export class GPIODTO {
  @ValidateNested()
  @Type(() => GPIOScheduleDTO)
  schedule?: GPIOScheduleDTO;

  @ValidateNested()
  @Type(() => CreateControlDTO)
  control?: CreateControlDTO | Types.ObjectId;
}

export class GPIOResponseDTO {
  control: ControlDTO;
}

export class ECDayNightTime {
  dayStartTime?: string;
  nightStartTime?: string;
}

export class ConfigurationsDTO {
  holdTime?: Date;
  buzzerStatus?: boolean;
  dosingType?: string;
  dosingMode?: string;
  ecLockout?: boolean;
  phLockout?: boolean;
  @IsEnum(TimeZoneEnum)
  @IsOptional()
  zone?: TimeZoneEnum;

  @IsString()
  @IsOptional()
  time?: string;

  @IsOptional()
  offlogTime?: number;

  @IsNumber()
  @IsOptional()
  uplinkInterval?: number;

  @IsNumber()
  @IsOptional()
  brightNess?: number;

  @IsString()
  @IsOptional()
  dateFormat?: string;

  @IsBoolean()
  @IsOptional()
  irrigationStatus?: boolean;

  @IsString()
  @IsOptional()
  stationMode?: string;

  @IsString()
  @IsOptional()
  samplingIntervalStatus?: boolean;

  @IsNumber()
  @IsOptional()
  samplingInterval?: number;

  temperatureUnit?: string;

  nutrientUnit?: string;

  externalAlarm?: boolean;
  screenLock?: boolean;
  screenLockPassword?: number;

  ecDayNightTime?: ECDayNightTime;
  relayLogic?: boolean;
}

export class DoseCountPropertiesDto {
  @IsString()
  status?: string;

  @IsNumber()
  max?: number;
}
export class AlarmsDTO {
  // @ValidateNested()
  // @Type(() => AlarmPropertiesDto)
  EC?: AlarmPropertiesDto;

  // @ValidateNested()
  // @Type(() => AlarmPropertiesDto)
  PH?: AlarmPropertiesDto;

  // @ValidateNested()
  // @Type(() => AlarmPropertiesDto)
  temperature?: AlarmPropertiesDto;

  // @ValidateNested()
  // @Type(() => AlarmPropertiesDto)
  doseCountAlarm?: DoseCountPropertiesDto;

  alarmHoldTime?: number;
}

export class OverrideDTO {
  EC: boolean;
  PH: boolean;
}

export class SubTaskDto {
  dosingMode: string;
  dosingType: string;
  setPoint?: number;
  maxDoseCount?: number;
}

export class ECTaskDto {
  ecDayTask?: SubTaskDto;
  ecNightTask?: SubTaskDto;
}

export class TasksDTO {
  ec?: ECTaskDto;
  ph?: SubTaskDto;
}

export class CreateDeviceConfigurationDto {
  // @ValidateNested()
  // @Type(() => DosingDto)
  dosing?: DosingDTO;

  // @ValidateNested({ each: true })
  // @Type(() => IrrigationStationDTOs)
  irrigationStations?: Record<string, IrrigationStationDTO>;

  // @ValidateNested({ each: true })
  // @Type(() => GpioDtos)
  gpios?: Record<GPIOKeys, GPIODTO>;
  switches?: Record<string, UpdateControlDTO>;
  // @ValidateNested()
  // @Type(() => PreferencesDto)
  preferences?: ConfigurationsDTO;
  overrides?: OverrideDTO;
  // @ValidateNested()
  // @Type(() => AlarmsDto)
  alarms?: AlarmsDTO;

  dosingChannelsSetting?: ChannelsDoseSettings;

  calibration?: CalibrationDTO;

  screenLockValue?: string; // it is either LOCK_SCREEN or UNLOCK_SCREEN

  tasks?: TasksDTO;
}

export class AlarmRespnseDTO {
  status: string;
  min?: number;
  max: number;
}

export class AlarmSettingsConfig {
  holdTime: Date | null;
}

export class AlarmsResponseDTO {
  EC: AlarmRespnseDTO;
  PH: AlarmRespnseDTO;
  temperature: AlarmRespnseDTO;
  doseCountAlarm: AlarmRespnseDTO;
  alarmHoldTime: number;
}

export class configurationsResponseDTO {
  buzzerStatus: boolean;
  timezone: TimeZoneEnum;
  offlogTime: number;
  uplinkInterval: number;
  brightNess: number;
  dateFormat: string;
  irrigationStatus: boolean;
  stationMode: string;
  samplingIntervalStatus: boolean;
  samplingInterval: number;
  temperatureUnit: string;
  nutrientUnit: string;
  externalAlarm: boolean;
  ecLockout: boolean;
  phLockout: boolean;
  dosingType: string;
  dosingMode: string;
  screenLock: boolean;
  ecDayNightTime: ECDayNightTime;
  relayLogic: boolean;
}
export class IrrigationStationResponseDTO {
  duration: string;
  interval: string | null;
  status: string;
  mode: string;
}
export class DeviceConfigurationV2DTO {
  dosing: DosingResponseDTO;
  irrigation: Record<string, IrrigationStationResponseDTO>;
  alarms: AlarmsResponseDTO;
  gpios: Record<GPIOKeys, GPIOResponseDTO>;
  overrides: OverrideDTO;
  configurations: configurationsResponseDTO;
  downlinkCommandQueueItems?: {
    queueItems: DownlinkCommandQueueItem[];
    errors: any;
  };
}

export class DownlinkDTO {
  config?: DeviceConfiguration;
  control?: ControlDocument;
}

export class ChannelDoseDTO extends DownlinkDTO {
  time: string;
  interval: number;
}

export class ChannelConfigDTO extends DownlinkDTO {
  nutrientType: string;
  channelName: string;
  status: string;
}

export class GPIOSwitchDTO extends DownlinkDTO {
  switchAddress: number;
  switchValue: number;
  downlinkId?: string;
}

export class ChannelsDoseSettings extends DownlinkDTO {
  channel: number;
  doseTime: number;
  doseInterval: number;
}

export class SetPoints extends DownlinkDTO {
  subCommandId: number;
  setPoint: number;
}

export class AlarmSettings extends DownlinkDTO {
  alarmType: number;
  status?: number;
  minValue?: number;
  maxValue?: number;
}

export class DoseCountAlarm extends DownlinkDTO {
  status?: number;
  alarmType?: number;
  maxCount?: number;
}

export class AlarmHoldTime extends DownlinkDTO {
  time: number;
}
export class ChannelConfig extends DownlinkDTO {
  nutrientType: number;
  channel: number;
  label: string;
  enable: number;
}

export class GPIOConfig extends DownlinkDTO {
  gpio: number;
  component: number;
  enable: number;
  label: string;
  setTimeHour?: number;
  setTimeMin?: number;
  setTimeSec?: number;
  resetTimeHour?: number;
  resetTimeMin?: number;
  resetTimeSec?: number;
}

export class EncoderPreferences extends DownlinkDTO {
  subCommandId: number;
  value: number;
}

export class TimeRelatedPrferences extends DownlinkDTO {
  subCommandId: number;
  time: number;
}

export class SetRTCNode extends DownlinkDTO {
  currentTime: number;
}

export class SetRTCDose extends DownlinkDTO {
  currentTime: any;
}

export class Callibration extends DownlinkDTO {
  subCommandId: number;
  callibrationValue: number;
}

export class AddNewPin extends DownlinkDTO {
  subCommandId: number;
  pin: number;
}

export class UpdatePin extends DownlinkDTO {
  subCommandId: number;
  oldPin: number;
  pin: number;
}
export class DownlinkCommandsDTO {
  manualSwitch?: GPIOSwitchDTO[];
  channelDoseSetting?: ChannelsDoseSettings[];
  setPoints?: SetPoints[];
  alarmSettings?: AlarmSettings[];
  doseCountAlarm?: DoseCountAlarm[];
  channelConfig?: ChannelConfig[];
  gpioConfig?: GPIOConfig[];
  preferences?: EncoderPreferences[];
  timeRelatedPrferences?: TimeRelatedPrferences[];
  setRTCNode?: SetRTCNode[];
  setRTCDose?: SetRTCDose[];
  callibration?: Callibration[];
  addNewPin?: AddNewPin[];
  updatePin?: UpdatePin[];
  alarmHoldTime?: AlarmHoldTime[];
}
