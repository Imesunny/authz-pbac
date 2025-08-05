import { NameRegex } from '@farm/dto/const';
import { InventoryEntity } from '@inventory/entity/inventory.entity';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';
import {
  InstanceStageMoveType,
  InstanceUnit,
} from '@workflow/entity/instance.entity';
import { float } from 'aws-sdk/clients/cloudfront';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNotEmptyObject,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { StepType } from './stage.dto';

export class CreateWorkflowInstanceDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  name: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  description: string;

  @IsString()
  polyhouseId: string;

  @IsString()
  farmId: string;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkflowInstanceStep)
  workflowInstanceSteps: WorkflowInstanceStep[];
}

export class UsedInventory {
  @IsNumber()
  price: float;

  @IsNumber()
  qty: float;
}

export class UpdateWorkflowInstanceDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  name: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  description: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkflowInstanceStep)
  workflowInstanceSteps: WorkflowInstanceStep[];

  @IsOptional()
  @Type(() => UsedInventory)
  usedInventories: UsedInventory[];
}

export class StartWorkflowInstanceDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  inventoryId: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  qty: float;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  batchPrefix: string;

  @IsEnum(InstanceUnit)
  unit: InstanceUnit;

  @IsDateString()
  @IsNotBlank()
  startDate: Date;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateNursery)
  nurseries: Nursery[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateZone)
  zones: Zone[];

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => UsedInventory)
  usedInventory: UsedInventory;
}

export class MoveWorkflowInstanceStepsDto {
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  outboundQty: float;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  mortalityQty: float;

  @IsDateString()
  @IsNotBlank()
  moveDate: Date;

  @IsString()
  @IsOptional()
  sourceNurseryId: string;

  @IsString()
  @IsOptional()
  sourceZoneId: string;

  @IsString()
  @IsOptional()
  destinationNurseryId: string;

  @IsString()
  @IsOptional()
  destinationZoneId: string;

  @IsEnum(InstanceStageMoveType)
  stageMoveType: InstanceStageMoveType;
}

export class CreateWorkflowInstancesBatchDto {
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  qty: float;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  mortalityQty: float;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  outboundQty: float;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  @Max(500000)
  pricePerUnit: float;

  @IsDateString()
  @IsNotBlank()
  harvestDate?: Date;

  @IsString()
  @IsOptional()
  nurseryId?: string;

  @IsString()
  @IsOptional()
  zoneId?: string;

  @IsString()
  @IsOptional()
  batchNo?: string;
}

export class WorkflowInstanceStepLogs {
  qty: number;
  movement: number;
  date: Date;
  nurseryId?: string;
  zoneId?: string;
  stageMoveType?: InstanceStageMoveType;
  createdDate?: Date;
}

export class GrowthParametersDTO {
  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  rootBiomass?: number;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 50)
  rootBiomassUnit?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  shootBiomass?: number;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 50)
  shootBiomassUnit?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  leafArea?: number;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 50)
  leafAreaUnit?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  plantHeight?: number;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 50)
  plantHeightUnit?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  leafCount?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  nodeCount?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  flowerCount?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  fruitCount?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  shootCount?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  headDiameter?: number;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 50)
  headDiameterUnit?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  stemDiameter?: number;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 50)
  stemDiameterUnit?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @IsNotEmpty()
  plantWeight?: number;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 50)
  plantWeightUnit?: string;
}

export class VisualParametersDTO {
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 500)
  leafColor?: string;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 500)
  wiltingSymptoms?: string;
}

export class FunctionalParametersDTO {
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  @IsNotEmpty()
  spadValue?: number;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 50)
  spadUnit?: string;
}

export class PlantPhysiologyDTO {
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  id?: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Plant number can only contain letters, numbers and spaces',
  })
  plantNumber: string;

  @ValidateNested()
  @Type(() => GrowthParametersDTO)
  @IsOptional()
  @IsNotEmptyObject()
  growthParameters?: GrowthParametersDTO;

  @ValidateNested()
  @Type(() => VisualParametersDTO)
  @IsOptional()
  @IsNotEmptyObject()
  visualParameters?: VisualParametersDTO;

  @ValidateNested()
  @Type(() => FunctionalParametersDTO)
  @IsOptional()
  @IsNotEmptyObject()
  functionalParameters?: FunctionalParametersDTO;
}

export class UpdatePlantPhysiologyDTO {
  @IsString()
  @IsOptional()
  @IsNotEmpty()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Plant number can only contain letters, numbers and spaces',
  })
  plantNumber?: string;

  @ValidateNested()
  @Type(() => GrowthParametersDTO)
  @IsOptional()
  @IsNotEmptyObject()
  growthParameters?: GrowthParametersDTO;

  @ValidateNested()
  @Type(() => VisualParametersDTO)
  @IsOptional()
  @IsNotEmptyObject()
  visualParameters?: VisualParametersDTO;

  @ValidateNested()
  @Type(() => FunctionalParametersDTO)
  @IsOptional()
  @IsNotEmptyObject()
  functionalParameters?: FunctionalParametersDTO;
}

export class WorkflowInstanceStep {
  name?: string;
  description?: string;
  stepId: string;
  parentId: string;
  sequence: string;
  duration: float;
  startDate?: Date;
  actualStartDate?: Date;
  endDate?: Date;
  actualEndDate?: Date;
  inboundQty: number;
  qty: number;
  type?: StepType;
  outboundQty: number;
  mortalityQty: number;
  status?: string;
  nurseries?: Nursery[];
  zones?: Zone[];
  workflowInstanceStepLogs?: WorkflowInstanceStepLogs[];
  plantPhysiology?: PlantPhysiologyDTO[];
}

export class CreateWorkflowInstanceStep {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @IsOptional()
  name: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  description: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  stepId?: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  parentId?: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  sequence: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  duration: float;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateNursery)
  nurseries: Nursery[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateZone)
  zones: Zone[];
}

export class CreateNursery {
  @IsString()
  @IsNotBlank()
  nurseryId: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  qty: float;
}

export class CreateZone {
  @IsString()
  @IsNotBlank()
  zoneId: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  qty: float;
}

export class Nursery {
  nurseryId: string;
  name?: string;
  qty?: float;
}
export class Zone {
  zoneId: string;
  name?: string;
  qty?: float;
}

export class WorkflowInstanceResponseDto {
  id: string;
  workflowInstanceId: string;
  name: string;
  organisationId: string;
  workflowInstanceSteps: WorkflowInstanceStep[];
  isInbuilt: boolean;
  inventory?: InventoryEntity;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
  expectedInventory: number;
  expectedInventoryPrice: number;
  usedInventory: number;
  usedInventoryPrice: number;
  unUsedInventory: number;
  unUsedInventoryPrice: number;
  taskTotalCost?: number;
}
