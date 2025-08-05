import { Transform } from 'class-transformer';
import {
  ArrayMinSize,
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
} from 'class-validator';

export enum StepState {
  ON = 'ON',
  OFF = 'OFF',
}

export class CreateStepDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsNotEmpty({ message: 'Label cannot be empty' })
  @MinLength(3, { message: 'Label must be at least 3 characters long' })
  @MaxLength(50, { message: 'Label cannot exceed 50 characters' })
  @Matches(/^[a-zA-Z0-9\s-_]+$/, {
    message:
      'Label can only contain letters, numbers, spaces, hyphens and underscores',
  })
  label: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'At least one supported state is required' })
  @IsEnum(StepState, {
    each: true,
    message: 'Invalid state',
  })
  @IsNotEmpty({ message: 'Supported states cannot be empty' })
  supportedStates: StepState[];

  @IsNumber()
  @IsNotEmpty({ message: 'Delay cannot be empty' })
  @Min(0, { message: 'Delay cannot be negative' })
  @Max(10, { message: 'Delay cannot exceed 10 seconds' })
  delay: number;

  @IsNumber()
  @IsNotEmpty({ message: 'Control component cannot be empty' })
  @Min(0, {
    message: 'Invalid controlComponentId format. Must be a valid Id',
  })
  @Max(13, {
    message: 'Must be a valid controlComponentId',
  })
  controlComponentId: number;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined) return true;
    return value;
  })
  isActive: boolean;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined) return true;
    return value;
  })
  isDefault?: boolean;
}

export class UpdateStepDto extends CreateStepDto {}

export class StepResponseDto extends CreateStepDto {
  @IsNumber()
  createdAt: number;

  @IsNumber()
  updatedAt: number;
}
