import {
  IsString,
  IsOptional,
  Length,
  Matches,
  IsNumber,
  Max,
  Min,
  // MinDate,
  IsDateString,
  // IsArray,
  // ArrayMinSize,
  // ArrayMaxSize,
  // IsEnum,
} from 'class-validator';
//import { TasksHistoryEntity } from '@tasks/entity/task.entity';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';
import { NameRegex } from '@farm/dto/const';

//import { TaskStatus } from '@tasks/entity/task.entity';
export class CreateTaskDto {
  @IsString()
  @IsNotBlank()
  farmId: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  zoneId?: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  workFlowId?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5000)
  severity?: number;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  taskName: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  category: string;

  @IsDateString()
  // @MinDate(new Date())
  dueDate: Date;

  @IsOptional()
  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  inventoryId: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  itemName: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5000)
  qty: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  inventoryCost: number;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  createdFor: string;
}

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  @IsNotBlank()
  farmId: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  zoneId?: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  workFlowId?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5000)
  severity?: number;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  taskName: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  category: string;

  @IsOptional()
  @IsDateString()
  // @MinDate(new Date())
  dueDate: Date;

  @IsOptional()
  @IsString()
  // @IsNotBlank()
  description: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  inventoryId: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  itemName: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5000)
  qty: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  inventoryCost: number;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  createdFor: string;
}

export class TasksHistoryResponseDto {
  tasksHistoryId: string;
  taskId: string;
  userId: string;
  comment: string;
  images?: string[];
  video?: string[];
  createdBy: string;
  updatedBy: string;
  createdByName: string;
  updatedByName: string;
  createdDate: Date;
  updatedDate: Date;
}

export class TaskResponseDto {
  taskId: string;
  farmId: string;
  polyhouseId?: string;
  nurseryId?: string;
  zoneId?: string;
  workFlowId?: string;
  inventoryCost?: number;
  inventoryId?: string;
  severity?: number;
  taskName: string;
  category: string;
  dueDate: Date;
  startTime: Date;
  endTime: Date;
  description: string;
  itemName: string;
  qty: number;
  status: string;
  taskAreatype?: string;
  taskAreaId?: string;
  createdBy: string;
  createdFor: string;
  updatedBy: string;
  createdByName: string;
  updatedByName: string;
  createdForName: string;
  createdDate: Date;
  updatedDate: Date;
  isWhatsAppMsgSent: boolean;
  tasksHistory: TasksHistoryResponseDto[];
}

export class CreateTaskHistory {
  @IsString()
  @IsNotBlank()
  comment: string;

  // @IsEnum(TaskStatus)
  // status: TaskStatus;

  // @IsOptional()
  // @IsArray()
  // @ArrayMinSize(1, { message: 'At least one string is required' })
  // @ArrayMaxSize(50, { message: 'Array length exceeds maximum allowed' })
  // @IsString({ each: true, message: 'Each element must be a string' })
  // images: string[];
}
