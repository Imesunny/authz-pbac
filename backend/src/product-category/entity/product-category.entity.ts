import { ProductEntity } from '@product/entity/product.entity';

export class ProductSubCategoryEntity {
  id: string;
  productCategoryId: string;
  name: string;
  description: string;
  products: ProductEntity[];
  units: string[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class ProductCategoryEntity {
  id: string;
  name: string;
  description: string;
  subCategories: ProductSubCategoryEntity[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class CreateProductCategoryEntity {
  name: string;
  description: string;
  // subCategories: ProductSubCategoryEntity[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class UpdateProductCategoryEntity {
  name?: string;
  description?: string;
  //subCategories?: ProductSubCategoryEntity[];
  updatedBy: string;
  updatedDate: Date;
}

export class CreateProductSubCategoryEntity {
  productCategoryId: string;
  name: string;
  description: string;
  units: string[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}
