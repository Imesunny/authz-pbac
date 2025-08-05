import { Module } from '@nestjs/common';
import { ProductCategoryController } from '@product-category/product-category.controller';
import { ProductCategoryService } from '@product-category/product-category.service';
import { ProductCategoryRepo } from '@product-category/repo/product-category.repo';
import { SubCategoryController } from '@product-category/sub-category/sub-category.controller';
import { SubCategoryService } from '@product-category/sub-category/sub-category.service';

@Module({
  controllers: [ProductCategoryController, SubCategoryController],
  providers: [ProductCategoryService, ProductCategoryRepo, SubCategoryService],
  exports: [ProductCategoryService, ProductCategoryRepo, SubCategoryService],
})
export class ProductCategoryModule {}
