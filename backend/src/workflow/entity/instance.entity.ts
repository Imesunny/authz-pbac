import {
  CreateWorkflowInstancesBatchDto,
  Nursery,
  WorkflowInstanceStep,
  Zone,
} from '@workflow/dto/instance.dto';

export enum InstanceStatus {
  DRAFT = 'DRAFT',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  TERMINATED = 'TERMINATED',
}

export enum InstanceUnit {
  KG = 'KG',
  PIECE = 'PIECE',
}

export enum InstanceStageMoveType {
  FORWARD = 'FORWARD',
  BACKWARD = 'BACKWARD',
}

export class InstanceEntity {
  id: string;
  workflowInstanceId: string;
  description: string;
  name: string;
  organisationId: string;
  inventoryId: string;
  workflowInstanceSteps: WorkflowInstanceStep[];
  status: string;
  isCompleted: boolean;
  completedBy: string;
  startedBy: string;
  recentMovedStage: string;
  isInbuilt: boolean;
  createdBy: string;
  updatedBy: string;
  batchPrefix: string;
  unit: InstanceUnit;
  createdDate: Date;
  updatedDate: Date;
  completedOn: Date;
  startedOn: Date;
  qty: number;
  batches: CreateWorkflowInstancesBatchDto[];
  usedInventories: UsedInventory[];
}

export class UsedInventory {
  qty: number;
  price: number;
}

export class ExtendedInstanceDto extends InstanceEntity {
  polyhouseId: string;
  farmId: string;
}

export class CreateInstanceEntity {
  workflowInstanceId: string;
  name: string;
  polyhouseId: string;
  farmId: string;
  description: string;
  organisationId: string;
  workflowInstanceSteps: WorkflowInstanceStep[];
  createdBy: string;
  updatedBy: string;
  usedInventories: UsedInventory[];
  createdDate: Date;
  updatedDate: Date;
}

export class UpdateInstanceEntity {
  name?: string;
  description?: string;
  batchPrefix?: string;
  workflowInstanceSteps?: WorkflowInstanceStep[];
  inventoryId?: string;
  status?: string;
  isCompleted?: boolean;
  completedBy?: string;
  startedBy?: string;
  isInbuilt?: boolean;
  updatedBy?: string;
  updatedDate?: Date;
  completedOn?: Date;
  startedOn?: Date;
  qty?: number;
  unit?: InstanceUnit;
  recentMovedStage?: string;
  usedInventories?: UsedInventory[];
}

export class CreateBatchEntity {
  batchNo?: string;
  qty: number;
  mortalityQty: number;
  outboundQty: number;
  harvestDate?: Date;
  createdBy: string;
  createdDate: Date;
  pricePerUnit: number;
  zoneId?: string;
  nurseryId?: string;
}

export class StartInstanceEntity {
  inventoryId: string;
  unit: InstanceUnit;
  qty: number;
  batchPrefix: string;
  startDate: Date;
  nurseries?: Nursery[];
  zones?: Zone[];
  usedInventory: UsedInventory;
}

export class MoveInstanceStepEntity {
  outboundQty: number;
  mortalityQty: number;
  moveDate: Date;
  sourceNurseryId?: string;
  sourceZoneId?: string;
  destinationNurseryId?: string;
  destinationZoneId?: string;
  stageMoveType?: InstanceStageMoveType;
}
