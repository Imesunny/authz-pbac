import { Injectable } from '@nestjs/common';
import { ProductCategoryRepo } from '@product-category/repo/product-category.repo';
import { ProductSubCategoryEntity } from '@product-category/entity/product-category.entity';

@Injectable()
export class SubCategoryService {
  constructor(private productCatRepo: ProductCategoryRepo) {}

  async getAllSubCategory(): Promise<ProductSubCategoryEntity[]> {
    return this.productCatRepo.getAllSubCategory();
  }
}
