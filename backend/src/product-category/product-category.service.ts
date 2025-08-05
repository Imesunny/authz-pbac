import { Injectable } from '@nestjs/common';
import {
  ProductCategoryEntity,
  CreateProductCategoryEntity,
  UpdateProductCategoryEntity,
  CreateProductSubCategoryEntity,
  ProductSubCategoryEntity,
} from '@product-category/entity/product-category.entity';
import { ProductCategoryRepo } from '@product-category/repo/product-category.repo';

@Injectable()
export class ProductCategoryService {
  constructor(private productCatRepo: ProductCategoryRepo) {}

  async addProductCategory(
    productCategory: CreateProductCategoryEntity,
  ): Promise<ProductCategoryEntity> {
    return this.productCatRepo.createProductCategory(productCategory);
  }

  async addProductSubCategory(
    productSubCategory: CreateProductSubCategoryEntity,
  ): Promise<ProductSubCategoryEntity> {
    return this.productCatRepo.createProductSubCategory(productSubCategory);
  }

  async getAllProductCategory(): Promise<ProductCategoryEntity[]> {
    return this.productCatRepo.getAllProductCategory();
  }

  async updateProductCategory(
    id: string,
    productCategory: UpdateProductCategoryEntity,
  ): Promise<ProductCategoryEntity> {
    return this.productCatRepo.updateProductCategory(id, productCategory);
  }

  async deleteProductCategory(id: string): Promise<void> {
    this.productCatRepo.deleteProductCategory(id);
  }
}
