export class ProductEntity {
  id: string;

  //categoryId: string;

  subCategoryId: string;

  //subCategoryName: string;

  name: string;

  unit: string;

  properties: string;

  createdBy: string;

  updatedBy: string;

  createdDate: Date;

  updatedDate: Date;

  isAdminApproved?: boolean;
}

export class CreateProductEntity {
  //categoryId: string;

  subCategoryId: string;

  // subCategoryName: string;

  name: string;

  unit: string;

  createdBy: string;

  updatedBy: string;

  createdDate: Date;

  updatedDate: Date;
}

export class UpdateProductEntity {
  //categoryId?: string;

  subCategoryId?: string;

  // subCategoryName?: string;

  name?: string;

  unit?: string;

  isAdminApproved?: boolean;

  updatedBy?: string;

  updatedDate?: Date;
}
