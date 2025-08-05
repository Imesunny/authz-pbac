import { EventType, SqsMsgDto } from '@sensor/dto/sensor.dto';

export class SensorDataEvent {
  id: string;
  type: EventType;
  data: SqsMsgDto;
}

export class PingPacketEvent {
  id: string;
  type: EventType;
  data: SqsMsgDto;
}

export class DeviceHealth {
  id: string;
  status: string;
}
