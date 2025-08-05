import {
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsOptional,
  IsEnum,
  IsBoolean,
} from 'class-validator';

export enum StepType {
  GERMINATION = 'Germination',
  NURSERY = 'Nursery',
  VEGETATIVE = 'Vegetative',
  FLOWERING_FRUITING = 'Flowering/Fruiting',
  HARVEST = 'Harvest',
}

export const mainStepsData = [
  {
    name: 'Germination',
    description:
      'Seed germination stage where seeds sprout and develop initial roots and shoots',
    type: StepType.GERMINATION,
  },
  {
    name: 'Nursery',
    description:
      'Young plants are nurtured in controlled conditions before transplanting',
    type: StepType.NURSERY,
  },
  {
    name: 'Vegetative',
    description:
      'Active growth phase where plants develop leaves, stems, and root systems',
    type: StepType.VEGETATIVE,
  },
  {
    name: 'Flowering/Fruiting',
    description:
      'Reproductive stage where plants produce flowers and develop fruits',
    type: StepType.FLOWERING_FRUITING,
  },
  {
    name: 'Harvest',
    description:
      'Final stage where mature crops are collected for consumption or processing',
    type: StepType.HARVEST,
  },
];

export class CreateStepDto {
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name cannot be empty' })
  @MinLength(3, { message: 'Name must be at least 3 characters long' })
  @MaxLength(20, { message: 'Name cannot exceed 20 characters' })
  name: string;

  @IsString({ message: 'Description must be a string' })
  @IsOptional()
  @MaxLength(100, { message: 'Description cannot exceed 100 characters' })
  readonly description?: string;

  @IsEnum(StepType, {
    message:
      'Type must be one of: Germination, Nursery, Vegetative, Flowering/Fruiting, Harvest',
  })
  @IsNotEmpty({ message: 'Type cannot be empty' })
  readonly type: StepType;

  @IsString({ message: 'FarmId must be a string' })
  @IsOptional()
  readonly farmId?: string;

  @IsString({ message: 'OrganisationId must be a string' })
  @IsOptional()
  readonly organisationId?: string;

  @IsString({ message: 'WorkflowId must be a string' })
  @IsOptional()
  readonly workflowId?: string;

  @IsBoolean({ message: 'IsDefault must be a boolean' })
  @IsOptional()
  readonly isDefault?: boolean;
}

export class UpdateStepDto {
  @IsString({ message: 'Name must be a string' })
  @IsOptional()
  @MinLength(3, { message: 'Name must be at least 3 characters long' })
  @MaxLength(20, { message: 'Name cannot exceed 20 characters' })
  readonly name?: string;

  @IsString({ message: 'Description must be a string' })
  @IsOptional()
  @MaxLength(100, { message: 'Description cannot exceed 100 characters' })
  readonly description?: string;

  @IsEnum(StepType, {
    message:
      'Type must be one of: Germination, Nursery, Vegetative, Flowering/Fruiting, Harvest',
  })
  @IsOptional()
  readonly type?: StepType;

  @IsString({ message: 'WorkflowId must be a string' })
  @IsOptional()
  readonly workflowId?: string;

  @IsBoolean({ message: 'IsDefault must be a boolean' })
  @IsOptional()
  readonly isDefault?: boolean;
}

export class StepResponseDto {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly type: StepType;
  readonly farmId?: string;
  readonly organisationId?: string;
  readonly workflowId?: string;
  readonly isDefault?: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
