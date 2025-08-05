import { float } from 'aws-sdk/clients/cloudfront';
import { Type } from 'class-transformer';
import {
  IsOptional,
  IsNumber,
  IsString,
  Length,
  // Max,
  // Min,
  // IsNotEmpty,
  IsArray,
  ArrayNotEmpty,
  ValidateNested,
  Matches,
  IsEnum,
} from 'class-validator';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';
import { NameRegex } from '@farm/dto/const';
import { StepType } from './stage.dto';

export class CreateWorkflowDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  name: string;

  @IsOptional()
  @IsString()
  //@IsNotBlank()
  @Length(0, 500)
  description: string;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkflowStep)
  workflowSteps: WorkflowStep[];
}

export class UpdateWorkflowDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  name: string;

  @IsOptional()
  @IsString()
  // @IsNotBlank()
  @Length(0, 500)
  description: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkflowStep)
  workflowSteps: WorkflowStep[];
}

export class WorkflowStep {
  name?: string;
  description?: string;
  stepId?: string;
  parentId?: string | null;
  sequence: number;
  duration?: float;
  type?: StepType;
}

export class CreateWorkflowStep {
  // For creating new steps
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(StepType)
  type?: StepType;

  // For using existing steps
  @IsOptional()
  @IsString()
  stepId?: string;

  // Workflow-specific fields
  @IsOptional()
  @IsString()
  parentId?: string;

  @IsNumber()
  sequence: number;

  @IsNumber()
  duration: number;
}

export class WorkflowResponseDto {
  id: string;
  workflowId: string;
  name: string;
  organisationId: string;
  workflowSteps: WorkflowStep[];
  isInbuilt: boolean;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}
