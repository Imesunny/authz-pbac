import { ParameterDataType } from '@sensor/dto/parameter.dto';

export class ParameterEntity {
  parameterId: string;

  uiLabel: string;

  visiblity: string;

  description: string;

  defaultValue: string;

  minValue: string;

  maxValue: string;

  readDataType: ParameterDataType;

  writeDataType: ParameterDataType;

  isWriteable: boolean;
}

export enum CommandStatus {
  QUEUED = 'QUEUED',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  ERROR_ON_DEVICE = 'ERROR_ON_DEVICE',
  ERROR_ON_SERVER = 'ERROR_ON_SERVER',
  EXECUTED = 'EXECUTED',
}

export class Schedule {
  id: number;
  startTime: number;
  stopTime: number;
}

export class Command {
  dataType: ParameterDataType;
  value: string;
}

export class PacketDevice {
  id: string;
}

export class PacketZone {
  id: string;
}

export class CommandAck {
  status: CommandStatus;
  commandId: string;
}

export class PacketEvent {
  id: string;
  type: string;
  timestamp: number;
  commandAck: CommandAck;
}

export class Packet {
  packetId: string;
  timestamp: number;
  device: PacketDevice;
  zone: PacketZone;
  organisation: {
    id: string;
  };
  farm: {
    id: string;
  };
  sensor: {
    id: string;
  };
  events: PacketEvent[];
}

export class CommandStatusLog {
  status: CommandStatus;
  packet?: Packet;
  date: Date;
}

export class IotCommandLogEntity {
  id?: string;
  organisationId: string;
  deviceId: string;
  farmId: string;
  sensorId: string;
  parameterId: string;
  zoneId: string;
  createdBy: string;
  status: CommandStatus;
  command?: Command;
  schedule?: Schedule;
  commandStatusLogs: CommandStatusLog[];
  createdDate: Date;
}
