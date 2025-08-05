import { Parameter, SensorType } from '@sensor/dto/sensor.dto';
import { bsonDateType } from '@shared/utils/date.utils';
import { mongoIDType } from '@database/mng-utils';

export class SensorDataEntity {
  id: string;
  deviceId: string;
  farmId: string;
  zoneId: string;
  sensorId: string;
  organisationId: string;
  packetId: string;
  eventId: string;
  iotTimestamp: string;
  sensorType: SensorType;
  createdOn: Date;
  data: Parameter[];
}

export class CreateSensorDataEntity {
  _id: mongoIDType;
  deviceId: string;
  farmId: string;
  sensorId: string;
  zoneId: string;
  organisationId: string;
  packetId: string;
  eventId: string;
  iotTimestamp: number;
  sensorType: SensorType;
  createdOn: bsonDateType;
  data: Parameter[];
}
