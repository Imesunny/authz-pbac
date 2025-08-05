import { SensorParameter } from '@sensor/dto/parameter.dto';
import { SensorLocation } from '@sensor/const';
import { bsonDateType } from '@shared/utils/date.utils';
import { SensorPropertiesDto } from '@sensor/dto/sensor.dto';

export class SensorEntity {
  id: string;
  sensorId: string;
  deviceId: string;
  sensorComponent: string;
  version: string;
  iotDeviceVersion: string;
  provider: string;
  category: string;
  zoneId: string;
  organisationId: string;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
  location?: SensorLocation;
  isManual?: boolean;
  parameters: SensorParameter[];
  area?: string;
  properties?: SensorPropertiesDto;
}

export class VPDTimeSeries {
  _id: any;
  deviceId: string;
  sensorId: string;
  farmId: string;
  zoneId: string;
  value: number;
  organisationId: string;
  packetId: string;
  iotTimestamp: number;
  createdOn: bsonDateType | Date;
}
