import { ControlDTO } from '@farm/dto/control.dto';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  DependencyLabel,
  DependencyType,
} from 'device-workflow/config/workflow-dependency-rules';
import { StepResponseDto, StepState } from 'device-workflow/step/dto/step.dto';

export class DependencyRuleDto {
  @IsEnum(DependencyLabel)
  @IsNotEmpty({ message: 'Dependency Label cannot be empty' })
  label: DependencyLabel;

  @IsEnum(DependencyType)
  @IsNotEmpty({ message: 'Dependency Type cannot be empty' })
  type: DependencyType;

  @IsBoolean()
  @IsOptional()
  required: boolean = true;
}

export class DeviceWorkflowStepDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9a-fA-F]{24}$/, {
    message: 'Invalid stepId format. Must be a valid MongoDB ObjectId',
  })
  stepId: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3, { message: 'Label must be at least 3 characters long' })
  @MaxLength(50, { message: 'Label cannot exceed 50 characters' })
  label: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1, { message: 'Sequence must be greater than 0' })
  sequence: number;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9a-fA-F]{24}$/, {
    message: 'Invalid controlId format. Must be a valid MongoDB ObjectId',
  })
  controlId: string;

  @IsEnum(StepState)
  @IsNotEmpty()
  state: StepState;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => DependencyRuleDto)
  dependencies?: DependencyRuleDto[];
}

export class CreateDeviceWorkflowDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3, { message: 'Name must be at least 3 characters long' })
  @MaxLength(100, { message: 'Name cannot exceed 100 characters' })
  name: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9a-fA-F]{24}$/, {
    message: 'Invalid mainControlId format. Must be a valid MongoDB ObjectId',
  })
  mainControlId: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1, { message: 'Retry count must be at least 1' })
  @Max(5, { message: 'Retry count cannot exceed 5' })
  retryCount: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DeviceWorkflowStepDto)
  steps: DeviceWorkflowStepDto[];
}

export class DeviceWorkflowStepResponseDto extends DeviceWorkflowStepDto {
  stepDetails?: StepResponseDto;
}

export class UpdateDeviceWorkflowDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  @Matches(/^[0-9a-fA-F]{24}$/, {
    message: 'Invalid mainControlId format. Must be a valid MongoDB ObjectId',
  })
  mainControlId?: string;

  @IsNumber()
  @IsOptional()
  @Min(1, { message: 'Retry count must be at least 1' })
  @Max(5, { message: 'Retry count cannot exceed 5' })
  retryCount: number;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => DeviceWorkflowStepDto)
  steps?: DeviceWorkflowStepDto[];
}

export class DeviceWorkflowResponseDto extends CreateDeviceWorkflowDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsOptional()
  farmId?: string;

  @IsString()
  @IsOptional()
  orgId?: string;

  @IsNumber()
  createdAt: number;

  @IsNumber()
  updatedAt: number;

  @IsOptional()
  mainControlDetails?: ControlDTO;
}
