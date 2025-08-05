import {
  CreateProductCategoryDto,
  CreateProductSubCategoryDto,
  UpdateProductCategoryDto,
} from '@product-category/dto/product-category.dto';
import {
  CreateProductCategoryEntity,
  CreateProductSubCategoryEntity,
  ProductCategoryEntity,
  ProductSubCategoryEntity,
} from '@product-category/entity/product-category.entity';

export class ProductCategoryMapper {
  static toCreateProductCategory(
    productCat: CreateProductCategoryDto,
    customerId: string,
  ): CreateProductCategoryEntity {
    return {
      ...productCat,
      // subCategories: data,
      createdBy: customerId,
      createdDate: new Date(),
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toUpdateProductCategory(
    productCat: UpdateProductCategoryDto,
    customerId: string,
  ) {
    return {
      ...productCat,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toProductCategoryResponse(productCat: ProductCategoryEntity) {
    return {
      categoryId: productCat.id,
      name: productCat.name,
      description: productCat.description,
      subCategories: productCat.subCategories,
      createdBy: productCat.createdBy,
      updatedBy: productCat.updatedBy,
      createdDate: productCat.createdDate,
      updatedDate: productCat.updatedDate,
    };
  }

  static toCreateProductSubCategory(
    productSubCat: CreateProductSubCategoryDto,
    customerId: string,
    productCategoryId: string,
  ): CreateProductSubCategoryEntity {
    return {
      ...productSubCat,
      productCategoryId,
      createdBy: customerId,
      createdDate: new Date(),
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toProductSubCategoryResponse(productSubCat: ProductSubCategoryEntity) {
    return {
      subCategoryId: productSubCat.id,
      productCategoryId: productSubCat.productCategoryId,
      name: productSubCat.name,
      description: productSubCat.description,
      units: productSubCat.units,
      products: productSubCat.products.filter(
        (p) => p?.isAdminApproved === true,
      ),
      createdBy: productSubCat.createdBy,
      updatedBy: productSubCat.updatedBy,
      createdDate: productSubCat.createdDate,
      updatedDate: productSubCat.updatedDate,
    };
  }
}
