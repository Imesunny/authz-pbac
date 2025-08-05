import { IsNotEmpty, IsString } from 'class-validator';
import { AreaType } from './const';
import { GPIOScheduleDTO } from './device.config.dto.v2';
import { DeviceWorkflowDocument } from 'device-workflow/entity/device-workflow.entity';
import { DeviceWorkflowResponseDto } from 'device-workflow/dto/device-workflow.dto';

export class UpdateControlDTO {
  deviceId?: string;
  controlId?: string;
  areaType?: string;
  polyhouseId?: string;
  farmId?: string;
  componentId?: number;
  gpio?: string;
  areaId?: string;
  areaName?: string;
  label?: string;
  active?: boolean;
  resetTime?: string;
  setTime?: string;
  status?: string;
  workflow?: any;
}

export class UpdateControlRequestDTO {
  schedule?: GPIOScheduleDTO;
  control?: UpdateControlDTO;
}

export class CreateControlDTO {
  gpio: string;
  farmId: string;
  polyhouseId: string;
  componentId: number;
  areaType: AreaType;
  areaId: string;
  areaName?: string;
  configId: string;
  @IsString()
  @IsNotEmpty()
  label: string;
  description: string;
  deviceId: string;
  startTime?: string;
  endTime?: string;
  status?: string;
  workflow?: any;
}

export class ControlDTO {
  deviceId: string;
  controlId: string;
  gpio: string;
  polyhouseId: string;
  farmId?: string;
  componentId: number;
  areaType: AreaType;
  areaId: string;
  areaName?: string;
  active: boolean;
  label: string;
  description: string;
  startTime?: string;
  endTime?: string;
  status?: string;
  workflow?: DeviceWorkflowResponseDto | null;
}
