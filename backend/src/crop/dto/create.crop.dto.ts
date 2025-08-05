import { IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';

export class GerminationMethod {
  @IsString()
  @IsNotBlank()
  type: string;

  @IsArray()
  @Type(() => Stage)
  @ValidateNested({ each: true })
  stages: Stage[];
}

export class Stage {
  @IsString()
  @IsNotBlank()
  name: string;

  @IsString()
  @IsNotBlank()
  duration: string;

  @IsString()
  @IsNotBlank()
  order: string;

  @IsArray()
  @Type(() => Parameter)
  @ValidateNested({ each: true })
  parameters: Parameter[];
}

export class Parameter {
  @IsString()
  @IsNotBlank()
  name: string;

  @IsString()
  @IsNotBlank()
  value: string;

  @IsString()
  @IsNotBlank()
  unit: string;
}

export class CreateCropDto {
  @IsString()
  @IsNotBlank()
  name: string;

  @IsString()
  @IsNotBlank()
  variety: string;

  @IsString()
  @IsNotBlank()
  scientificName: string;

  @IsArray()
  @Type(() => GerminationMethod)
  @ValidateNested({ each: true })
  germinationMethods: GerminationMethod[];
}
