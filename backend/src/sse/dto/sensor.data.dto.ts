import { SensorData } from '@sensor/dto/sensor.dto';

export class SensorDataResponse {
  id: string;
  deviceId: string;
  farmId: string;
  zoneId: string;
  organisationId: string;
  packetId: string;
  eventId: string;
  iotTimestamp: string;
  sensorType: string;
  data: SensorData[];
}

export class DeviceStatusEventData {
  farmId: string;
  deviceId: string;
  organisationId: string;
}
