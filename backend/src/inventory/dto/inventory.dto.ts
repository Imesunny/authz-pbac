import {
  IsString,
  IsOptional,
  Length,
  IsNumber,
  IsNotEmpty,
  Min,
  ValidateNested,
  ArrayMinSize,
  IsArray,
} from 'class-validator';

import { IsNotBlank } from '@shared/utils/custom.validation.decorator';
import { InventoryEntity } from '@inventory/entity/inventory.entity';
import { Type } from 'class-transformer';

const epoch = 1577880000000; // January 1, 2020

export class CreateInventoryDTO {
  @IsString()
  @IsNotBlank()
  productId: string;

  @IsNumber(
    { allowNaN: false, maxDecimalPlaces: 2 },
    { message: 'cost must be a valid number with up to 2 decimal places.' },
  )
  @Type(() => Number)
  @Min(0, { message: 'cost must be a positive number or zero.' })
  cost: number;

  @IsNumber()
  @Min(epoch, { message: 'time must be greater than 1 Jan 2020' })
  time: number;

  @IsString()
  @IsNotBlank()
  farmId: string;

  @IsOptional()
  @IsString()
  @Length(0, 5000)
  description: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 5000)
  provider: string;

  @IsNumber()
  @Min(1)
  quantity: number;
}

export class UpdateInventoryDto {
  @IsOptional()
  @IsString()
  @IsNotBlank()
  productId: string;

  // @IsOptional()
  // @IsString()
  // @IsNotBlank()
  // @Length(1, 50)
  // name: string;

  // @IsOptional()
  // @IsString()
  // @IsNotBlank()
  // @Length(1, 50)
  // subCategoryName: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  farmId: string;

  @IsOptional()
  @IsString()
  //@IsNotBlank()
  @Length(0, 5000)
  description: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 5000)
  provider: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  quantity: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  used: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  wastage: number;
}

export class InventoryResponseDto {
  inventoryId: string;
  productId: string;
  name: string;
  // subCategoryName: string;
  farmId: string;
  description: string;
  provider: string;
  quantity: number;
  used: number;
  wastage: number;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class Product {
  id: string;
  name: string;
  unit: string;
  inventories: InventoryEntity[];
}

export class InventoryLookupResponseDto {
  id: string;
  products: Product[];
}

export class InVoiceUploadReqDTO {
  @IsArray()
  @ArrayMinSize(1, { message: 'at least one invoice file should be present' })
  @ValidateNested({ each: true })
  @Type(() => InvoiceFile)
  files: InvoiceFile[];

  @IsString()
  @IsNotEmpty()
  inventoryId: string;
}

export class InvoiceFile {
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @IsString()
  @IsNotEmpty()
  sha256: string;

  @IsString()
  @IsNotEmpty()
  contentType: string;

  @IsNumber()
  @IsNotEmpty()
  size: number;
}

export class UploadResponseDTO {
  fileName: string;
  uploadId: string;
  url: string;
  metadata: Record<string, string>;
  expires: number;
}
