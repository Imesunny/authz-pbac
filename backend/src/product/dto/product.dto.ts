import { IsString, Length, Matches, IsOptional } from 'class-validator';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';
import { NameRegex } from '@farm/dto/const';

export class CreateProductDto {
  // @IsString()
  // @IsNotBlank()
  // categoryId: string;

  @IsString()
  @IsNotBlank()
  subCategoryId: string;

  // @IsString()
  // @IsNotBlank()
  // @Length(1, 50)
  // subCategoryName: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  name: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  unit: string;
}

export class UpdateProductDto {
  // @IsOptional()
  // @IsString()
  // @IsNotBlank()
  // categoryId: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  subCategoryId: string;

  // @IsOptional()
  // @IsString()
  // @IsNotBlank()
  // @Length(1, 50)
  // subCategoryName: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  name: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  units: string;
}

export class ProductResponseDto {
  productId: string;

  //categoryId: string;

  subCategoryId: string;

  //subCategoryName: string;

  name: string;

  units: string;

  createdBy: string;

  updatedBy: string;

  createdDate: Date;

  updatedDate: Date;
}
