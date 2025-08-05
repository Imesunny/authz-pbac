import {
  SensorType,
  Parameter,
  SensorPropertiesDto,
} from '@sensor/dto/sensor.dto';

export class SensorDataResponseDto {
  id: string;
  deviceId: string;
  farmId: string;
  zoneId: string;
  organisationId: string;
  packetId: string;
  eventId: string;
  iotTimestamp: string;
  sensorType: SensorType;
  createdOn: Date;
  data: Parameter[];
}

export class HarvestedBreakupResponseDto {
  cropName: string;
  quantity: number;
}

export class ChartOptionType {
  type: string;
  isLegend: boolean;
}

export class TimelineType {
  lastQuarter: string;
  runningMonths: string[];
}

export class BatchType {
  batchName: string;
  harvest: number;
}

export class GraphDataType {
  name: string;
  harvest: number;
  batches: BatchType[];
}

export class StackedBarGraphDto {
  name: string;
  totalHarvest: number;
  unit: string;
  data: GraphDataType[];
}

export class DonutGraphDto {
  name: string;
  total: number;
}

export class AnalyticsGraphDto {
  chartOption: ChartOptionType;
  timeline: TimelineType;
  graphData: StackedBarGraphDto[] | DonutGraphDto[];
}

export class CropAnalyticsResponseDto {
  name: string;
  quantity: number;
}

export class MortatilityRateResponseDto {
  name: string;
  percent: number;
}

export class TaskTatResponseDto {
  category: string;
  avg: number;
}

export class ParameterGraphDataDto {
  uiLabel: string;
  parameterId: string;
  sensorId: string;
  unit: string;
  value: number;
  createdOn: Date;
}

export class SensorGraphDataDto {
  uiLabel: string;
  parameterId: string;
  unit: string;
  values: number[];
  labels: Date[] | string[];
  cumulativeData?: { labels: Date[] | string[]; values: number[] };
  properties?: SensorPropertiesDto;
  zoneId?: string;
}
