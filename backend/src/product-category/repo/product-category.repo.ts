import { Injectable } from '@nestjs/common';

import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import {
  ProductCategoryEntity,
  CreateProductCategoryEntity,
  UpdateProductCategoryEntity,
  CreateProductSubCategoryEntity,
  ProductSubCategoryEntity,
} from '@product-category/entity/product-category.entity';

@Injectable()
export class ProductCategoryRepo {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
  ) {}

  async createProductCategory(
    productCat: CreateProductCategoryEntity,
  ): Promise<ProductCategoryEntity> {
    return this.prismaRepo.insertOne(this.prisma.productCategory, productCat);
  }

  async createProductSubCategory(
    productSubCat: CreateProductSubCategoryEntity,
  ): Promise<ProductSubCategoryEntity> {
    return this.prismaRepo.insertOne(
      this.prisma.productSubCategory,
      productSubCat,
    );
  }

  async getAllProductCategory(): Promise<ProductCategoryEntity[]> {
    return this.prismaRepo.findMany(
      this.prisma.productCategory,
      undefined,
      undefined,
      {
        subCategories: {
          include: {
            products: true,
          },
        },
      },
    );
  }

  async updateProductCategory(
    id: string,
    productCategory: UpdateProductCategoryEntity,
  ): Promise<ProductCategoryEntity> {
    return this.prismaRepo.update(
      this.prisma.productCategory,
      { id },
      productCategory,
    );
  }

  async deleteProductCategory(id: string): Promise<void> {
    this.prismaRepo.deleteOne(this.prisma.productCategory, id);
  }

  async getAllSubCategory(): Promise<ProductSubCategoryEntity[]> {
    return this.prismaRepo.findMany(
      this.prisma.productSubCategory,
      undefined,
      undefined,
      { products: true },
    );
  }
}
