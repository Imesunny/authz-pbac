import { Injectable } from '@nestjs/common';

import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import {
  ProductEntity,
  CreateProductEntity,
  UpdateProductEntity,
} from '@product/entity/product.entity';
import { ProductSubCategoryEntity } from '@product-category/entity/product-category.entity';
import { InventoryEntity } from '@inventory/entity/inventory.entity';

@Injectable()
export class ProductRepo {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
  ) {}

  async createProduct(Product: CreateProductEntity): Promise<ProductEntity> {
    return this.prismaRepo.insertOne(this.prisma.product, Product);
  }

  async getAllProduct(): Promise<ProductEntity[]> {
    return this.prismaRepo.findMany(this.prisma.product, {
      isAdminApproved: true,
    });
  }

  async updateProduct(
    id: string,
    Product: UpdateProductEntity,
  ): Promise<ProductEntity> {
    return this.prismaRepo.update(this.prisma.product, { id }, Product);
  }

  async deleteProduct(id: string): Promise<void> {
    this.prismaRepo.deleteOne(this.prisma.product, id);
  }

  async getProductsByIds(productIds: string[]): Promise<ProductEntity[]> {
    return await this.prismaRepo.findMany(this.prisma.product, {
      id: { in: productIds },
    });
  }

  async getSubcategory(id: string): Promise<ProductSubCategoryEntity> {
    return this.prismaRepo.findByDocId(this.prisma.productSubCategory, {
      id,
    });
  }
}
