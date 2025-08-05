import { Parameter } from '@sensor/dto/sensor.dto';
import { CreateSensorDataEntity } from '@sensor/entity/sensor-data.entity';

export class ParsedSensorParam {
  sensorId: string;
  params: Parameter[];
}

export interface NetDeviceDataParserStrategy {
  parse(data: any): Promise<ParsedSensorData>;
}

export interface ParsedSensorData {
  devEUI?: string;
  sensorEntities: CreateSensorDataEntity[];
  sensors: ParsedSensorParam[];
  gpios?: number[];
}
