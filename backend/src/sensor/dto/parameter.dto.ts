import {
  IsString,
  IsBoolean,
  IsOptional,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  ValidateNested,
  IsObject,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';
import { IsValidTimestamp } from '@shared/validation/customer.decorator.validation';

export enum ParameterDataType {
  Integer = 'integer',
  Float = 'float',
  String = 'string',
  Object = 'object',
}

export enum CommandType {
  Command = 'COMMAND',
  Schedule = 'COMMAND_SCHEDULE',
}

export class CreateParameterDto {
  @IsString()
  @IsNotBlank()
  @IsOptional()
  parameterId: string;

  @IsString()
  @IsNotBlank()
  uiLabel: string;

  @IsString()
  @IsNotBlank()
  visiblity: string;

  @IsString()
  @IsOptional()
  description: string;

  @IsString()
  @IsNotBlank()
  defaultValue: string;

  @IsString()
  @IsOptional()
  @IsNotBlank()
  minValue: string;

  @IsString()
  @IsOptional()
  @IsNotBlank()
  maxValue: string;

  @IsEnum(ParameterDataType)
  readDataType: ParameterDataType;

  @IsEnum(ParameterDataType)
  writeDataType: ParameterDataType;

  @IsBoolean()
  isWriteable: boolean;

  @IsOptional()
  unit?: string | null;

  @IsOptional()
  isGraph?: boolean;

  @IsOptional()
  isSchedule?: boolean;
}

export class ScheduleDto {
  @IsNumber()
  @IsNotEmpty()
  id: number;

  @IsNumber()
  @IsNotEmpty()
  startTime: number;

  @IsNumber()
  @IsNotEmpty()
  stopTime: number;

  duration?: string;
}

export class UpdateParameterDto {
  // @IsOptional()
  // @IsString()
  // @IsNotEmpty()
  // version: string;

  // @IsOptional()
  // @IsString()
  // @IsNotEmpty()
  // iotDeviceVersion: string;

  // @IsOptional()
  // @IsString()
  // @IsNotEmpty()
  // provider: string;

  // @IsOptional()
  // @IsString()
  // @IsNotEmpty()
  // category: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  uiLabel?: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  visiblity?: string;

  @IsOptional()
  @IsString()
  //@IsNotBlank()
  description?: string;

  @IsOptional()
  @IsEnum(ParameterDataType)
  readDataType?: ParameterDataType;

  @IsEnum(ParameterDataType)
  writeDataType?: ParameterDataType;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  defaultValue?: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  currentValue?: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  minValue?: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  maxValue?: string;

  @IsOptional()
  @IsBoolean()
  isWriteable?: boolean;

  @IsOptional()
  @IsBoolean()
  isSchedule?: boolean;

  @IsOptional()
  @IsNumber()
  scheduleCount?: number;

  @IsOptional()
  @IsArray()
  @Type(() => ScheduleDto)
  @ValidateNested({ each: true })
  schedule?: ScheduleDto[];

  @IsOptional()
  setting?: any;
}

export class SensorParameter {
  parameterId: string;
  // version: string;
  // iotDeviceVersion: string;
  // provider: string;
  // category: string;
  uiLabel: string;
  visiblity: string;
  description: string;
  defaultValue: string;
  currentValue: string;
  setting: any;
  minValue: string;
  maxValue: string;
  isWriteable: boolean;
  isSchedule: boolean;
  scheduleCount?: number;
  schedule?: any;
  isGraph?: boolean;
  unit?: string;
  readDataType: ParameterDataType;
  writeDataType: ParameterDataType;
  preferredUnit?: string;
}

export class ParameterResponseDto {
  id: string;
  sensorId: string;
  sensorComponent: string;
  version: string;
  iotDeviceVersion: string;
  provider: string;
  category: string;
  zoneId: string;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
  parameters: SensorParameter[];
}

// export class Interval {
//   @IsNumber()
//   interval: number;

//   @IsString()
//   @IsNotBlank()
//   unit: string;
// }

export class Schedule {
  @IsNumber()
  @IsNotEmpty()
  id: number;

  @IsNumber()
  @IsNotEmpty()
  startTime: number;

  @IsNumber()
  @IsNotEmpty()
  stopTime: number;
}

export class ParameterDto {
  // @IsString()
  // @IsNotBlank()
  // zoneId: string;

  // @IsEnum(ParameterDataType)
  // dataType: ParameterDataType;
  @IsOptional()
  value: any;

  // @IsOptional()
  // @IsString()
  // @IsNotBlank()
  // commandType: string;

  @IsOptional()
  @IsObject()
  @Type(() => Schedule)
  @ValidateNested({ each: true })
  schedule: Schedule;
}

export class Commands {
  commandId: string;
  type: string;
  timestamp: number;
  sensorId: string;
  parameterId: string;
  dataType?: ParameterDataType;
  value?: string | object;
  schedule?: {
    id: string;
    startTime: number;
    stopTime: number;
  };
}

export class CommandToSend {
  packetId: string;
  timestamp: number;
  organisation: {
    id: string;
  };
  device: {
    id: string;
  };
  farm: {
    id: string;
  };
  zone: {
    id: string;
  };
  sensor: {
    id: string;
  };
  commands: Commands[];
}

export enum DeviceHealth {
  Up = 'up',
  Down = 'down',
  NotReachable = 'notReachable',
}

export class CreateParameterDTO {
  @IsNotEmpty()
  @IsString()
  parameterId: string;

  @IsNotEmpty()
  value: number;

  @IsNotEmpty()
  @IsValidTimestamp({
    message: 'time must be between 1970-01-01 and the current time',
  })
  time: number;
}
