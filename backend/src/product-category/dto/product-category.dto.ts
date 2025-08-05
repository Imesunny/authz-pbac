import {
  IsString,
  IsOptional,
  //ValidateNested,
  IsArray,
  //ArrayNotEmpty,
  Length,
  Matches,
  ArrayMinSize,
} from 'class-validator';
import { ProductEntity } from '@product/entity/product.entity';
//import { Type } from 'class-transformer';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';
import { NameRegex } from '@farm/dto/const';

export class ProductSubCategory {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  // @Matches(/^[a-zA-Z0-9_\s]*$/, {
  //   message: 'String should not contain special characters',
  // })
  name: string;

  @IsString()
  //@IsNotBlank()
  @Length(0, 5000)
  description: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  units: string[];
}

export class CreateProductSubCategoryDto {
  // @IsString()
  // @IsNotBlank()
  // @Length(1, 50)
  // productCategoryId: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  // @Matches(/^[a-zA-Z0-9_\s]*$/, {
  //   message: 'String should not contain special characters',
  // })
  name: string;

  @IsString()
  //@IsNotBlank()
  @Length(0, 5000)
  description: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  units: string[];
}

export class CreateProductCategoryDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  name: string;

  @IsString()
  // @IsNotBlank()
  @Length(0, 5000)
  description: string;

  // @IsArray()
  // @ArrayNotEmpty()
  // @ArrayMinSize(1)
  // @ValidateNested({ each: true })
  // @Type(() => ProductSubCategory)
  // subCategories: ProductSubCategory[];
}

export class UpdateProductCategoryDto {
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
  // @IsNotBlank()
  @Length(0, 5000)
  description: string;

  // @IsOptional()
  // @IsArray()
  // @ArrayNotEmpty()
  // @ArrayMinSize(1)
  // @ValidateNested({ each: true })
  // @Type(() => ProductSubCategory)
  // subCategories: ProductSubCategory[];
}

export class ProductCategoryResponseDto {
  categoryId: string;
  name: string;
  description: string;
  subCategories: ProductSubCategory[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class ProductSubCategoryResponseDto {
  subCategoryId: string;
  productCategoryId: string;
  name: string;
  description: string;
  units: string[];
  products?: ProductEntity[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}
