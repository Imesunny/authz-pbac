import { ProductEntity } from '@product/entity/product.entity';
import { File } from '@shared/dto/s3';
export class InventoryEntity {
  id: string;
  productId: string;
  name: string;
  organisationId: string;
  farmId: string;
  description: string;
  provider: string;
  quantity: number;
  used: number;
  wastage: number;
  cost: number;
  time: number;
  unit?: string;
  product?: ProductEntity;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
  files: File[];
}

export class CreateInventoryEntity {
  productId: string;
  organisationId: string;
  farmId: string;
  description: string;
  provider: string;
  quantity: number;
  used?: number;
  cost: number;
  time: number;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
  files: File[];
}

export class UpdateInventoryEntity {
  productId?: string;
  farmId?: string;
  description?: string;
  provider?: string;
  quantity?: number;
  used?: number;
  updatedBy: string;
  updatedDate: Date;
}
