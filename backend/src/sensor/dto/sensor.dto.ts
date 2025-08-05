import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  IsObject,
  IsArray,
  ValidateNested,
  IsOptional,
  IsNotEmptyObject,
  ArrayNotEmpty,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  CreateParameterDTO,
  CreateParameterDto,
  SensorParameter,
} from '@sensor/dto/parameter.dto';
import { CommandAck } from '@sensor/entity/parameter.entity';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';
import { SensorLocation } from '@sensor/const';

export class CreateSensorDto {
  // @IsString()
  // @IsNotEmpty()
  // @IsNotBlank()
  // sensorId: string;

  @IsString()
  @IsNotEmpty()
  @IsNotBlank()
  deviceId: string;

  @IsString()
  @IsNotEmpty()
  @IsNotBlank()
  sensorComponent: string;

  @IsString()
  @IsNotEmpty()
  @IsNotBlank()
  version: string;

  @IsString()
  @IsNotEmpty()
  @IsNotBlank()
  iotDeviceVersion: string;

  @IsString()
  @IsNotEmpty()
  @IsNotBlank()
  provider: string;

  @IsString()
  @IsNotEmpty()
  @IsNotBlank()
  category: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @IsNotBlank()
  zoneId?: string | null;

  @ValidateNested()
  @Type(() => CreateParameterDto)
  parameters?: CreateParameterDto[];

  @IsOptional()
  isManual?: boolean;
}

export class SensorPropertiesDto {
  depth?: string;
}

export class SensorResponseDto {
  id: string;
  sensorId: string;
  sensorComponent: string;
  version: string;
  iotDeviceVersion: string;
  provider: string;
  category: string;
  zoneId: string;
  // polyhouseId?: string;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
  isManual?: boolean;
  location?: SensorLocation;
  parameters: SensorParameter[];
  area?: string;
  properties?: SensorPropertiesDto;
}

export class FarmSensorDto {
  polyhouseSensors: { [k: string]: SensorResponseDto[] };
}

export class Health {
  @IsString()
  @IsNotBlank()
  status: string;
}

export class ScheduleDTO {
  id: number;
  startTime: number;
  stopTime: number;
}

export class SensorDataPayload {
  @IsString()
  @IsNotBlank()
  sensorId: string;

  @IsString()
  @IsNotBlank()
  parameter: string;

  @IsNumber()
  value: number;

  @IsOptional()
  schedule?: ScheduleDTO[];

  @IsOptional()
  setting?: JSON;
}

export class Event {
  @IsString()
  @IsNotBlank()
  id: string;

  @IsString()
  @IsNotBlank()
  type: string;

  @IsNotEmpty()
  @IsNumber()
  timestamp: number;

  @IsObject()
  health: Health;

  payload: SensorDataPayload[];
}

export class Device {
  @IsString()
  @IsNotBlank()
  id: string;

  @IsOptional()
  status: string;

  @IsOptional()
  lastPingPacketReceived: Date;
}

export class Zone {
  @IsString()
  @IsNotBlank()
  id: string;
}

export class FarmId {
  @IsString()
  @IsNotBlank()
  id: string;
}

export class PingPacketDto {
  @IsString()
  @IsNotBlank()
  packetId: string;

  @IsNotEmpty()
  @IsNumber()
  timestamp: number;

  @IsObject()
  @ValidateNested()
  @Type(() => Device)
  device: Device;

  @IsObject()
  @ValidateNested()
  @Type(() => FarmId)
  farm: FarmId;

  // @IsObject()
  // @ValidateNested()
  // @Type(() => Zone)
  // zone: Zone;

  @IsArray()
  @ValidateNested({ each: true })
  events: Event[];
}

export enum SensorType {
  parameters = 'parameters',
}

export class SensorData {
  @IsString()
  @IsNotBlank()
  id: string;

  @IsEnum(SensorType)
  type: SensorType;

  @IsArray()
  @ValidateNested({ each: true })
  parameters: Parameter[];

  @IsNumber()
  @IsNotEmpty()
  timestamp: number;
}

export class Parameter {
  @IsString()
  @IsNotBlank()
  parameterId: string;

  @IsString()
  // @IsNotBlank()
  value: number;

  @IsOptional()
  schedule?: ScheduleDTO[];

  @IsOptional()
  setting?: JSON;
}

export class SqsMsgData {
  @IsString()
  @IsNotBlank()
  device_id: string;

  @IsString()
  @IsNotBlank()
  farmId: string;

  @IsString()
  @IsNotBlank()
  zoneId: string;

  @IsString()
  @IsNotBlank()
  customer_id: string;

  @IsString()
  @IsNotBlank()
  packetId: string;

  @IsString()
  @IsNotBlank()
  event_id: string;

  @IsString()
  @IsNotBlank()
  iot_timestamp: string;

  @IsEnum(SensorType)
  sensor_type: SensorType;

  @IsArray()
  @ValidateNested({ each: true })
  data: SensorData[];
}

export enum EventType {
  CTRL_PING = 'CTRL_PING',
  parameters = 'parameters',
  COMMAND_ACK = 'COMMAND_ACK',
  DEVICE_HEALTH_DOWN = 'DEVICE_HEALTH_DOWN',
  ALERT = 'ALERT',
}

export class AckEvent {
  id: string;
  type: string;
  timestamp: number;
  commandAck: CommandAck;
}

export class SqsMsgDto {
  packetId: string;
  timestamp: string;
  device: {
    id: string;
  };
  zone: {
    id: string;
  };
  farm: {
    id: string;
  };
  sensor: {
    id: string;
  };
  organisation: {
    id: string;
  };
  events: Event[];
}

export class OrganisationId {
  @IsString()
  @IsNotBlank()
  id: string;
}

export class DeviceId {
  // @IsString()
  // @IsNotBlank()
  // location: string;

  // @IsString()
  // @IsNotBlank()
  // status: string;

  @IsString()
  @IsNotBlank()
  id: string;
}

export class ZoneId {
  @IsString()
  @IsNotBlank()
  id: string;
}

export class CtrlPingEvent {
  @IsString()
  @IsNotBlank()
  id: string;

  @IsString()
  @IsNotBlank()
  type: string;

  @IsNumber()
  @IsNotEmpty()
  timestamp: number;

  @IsObject()
  @ValidateNested()
  @Type(() => Health)
  health: Health;
}

export class CtrlPingEventDto {
  @IsString()
  @IsNotBlank()
  packetId: string;

  @IsNumber()
  @IsNotEmpty()
  timestamp: number;

  @IsObject()
  @ValidateNested()
  @Type(() => OrganisationId)
  organisation: OrganisationId;

  @IsObject()
  @ValidateNested()
  @Type(() => DeviceId)
  device: DeviceId;

  @IsObject()
  @ValidateNested()
  @Type(() => FarmId)
  farm: FarmId;

  // @IsObject()
  // @ValidateNested()
  // @Type(() => ZoneId)
  // zone: ZoneId;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CtrlPingEvent)
  events: CtrlPingEvent[];
}

export class ParameterEvent {
  @IsString()
  @IsNotBlank()
  id: string;

  @IsString()
  @IsNotBlank()
  type: string;

  @IsNumber()
  @IsNotEmpty()
  timestamp: number;

  @IsArray()
  @ArrayNotEmpty()
  // @ValidateNested()
  // @Type(() => SensorDataPayload)
  payload: SensorDataPayload[];
}

export class SensorParameterEventDto {
  @IsString()
  @IsNotBlank()
  packetId: string;

  @IsNumber()
  @IsNotEmpty()
  timestamp: number;

  @IsObject()
  @ValidateNested()
  @Type(() => OrganisationId)
  organisation: OrganisationId;

  @IsObject()
  @ValidateNested()
  @Type(() => DeviceId)
  device: DeviceId;

  @IsObject()
  @ValidateNested()
  @Type(() => FarmId)
  farm: FarmId;

  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => ZoneId)
  zone: ZoneId;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ParameterEvent)
  events: ParameterEvent[];
}

export class CommandAckDto {
  @IsString()
  @IsNotBlank()
  status: string;

  @IsString()
  @IsNotBlank()
  commandId: string;
}

export class CommandAckEvent {
  @IsString()
  @IsNotBlank()
  id: string;

  @IsString()
  @IsNotBlank()
  type: string;

  @IsNumber()
  @IsNotEmpty()
  timestamp: number;

  @IsObject()
  @ValidateNested()
  @Type(() => CommandAckDto)
  commandAck: CommandAckDto;
}

export class CommandAckEventDto {
  @IsString()
  @IsNotBlank()
  packetId: string;

  @IsNumber()
  @IsNotEmpty()
  timestamp: number;

  @IsObject()
  @ValidateNested()
  @Type(() => OrganisationId)
  organisation: OrganisationId;

  @IsObject()
  @ValidateNested()
  @Type(() => DeviceId)
  device: DeviceId;

  @IsObject()
  @ValidateNested()
  @Type(() => FarmId)
  farm: FarmId;

  @IsObject()
  @ValidateNested()
  @Type(() => ZoneId)
  zone: ZoneId;

  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CommandAckEvent)
  events: CommandAckEvent[];
}

class Polyhouse {
  @IsNotEmpty()
  @IsString()
  id: string;

  @IsOptional()
  zoneId?: string;

  @IsOptional()
  nurseryId?: string;
}

export class CreateSensorDataDTO {
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => Polyhouse)
  polyhouse: Polyhouse;

  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @Type(() => CreateParameterDTO)
  parameters: CreateParameterDTO[];
}

export class UpdateSensorZoneByDeviceDTO {
  zoneId: string;
}
