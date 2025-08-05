import { Injectable } from '@nestjs/common';

import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import {
  CreateInventoryEntity,
  InventoryEntity,
  UpdateInventoryEntity,
} from '@inventory/entity/inventory.entity';
import { InventoryLookupResponseDto } from '@inventory/dto/inventory.dto';
import { ProductEntity } from '@product/entity/product.entity';
import { BaseRepository } from '@shared/repo/base.repo';
import { QueryBuilder } from '@database/prisma.query';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { InventoryRevenue } from '@cost-management/dto/revenue.analysis.dto';

export interface IInventoryRepo {
  createInventory(inventory: CreateInventoryEntity): Promise<InventoryEntity>;

  getAllInventory(
    farmId: string,
    subCategoryName?: string,
  ): Promise<InventoryEntity[]>;

  updateInventory(
    id: string,
    inventory: UpdateInventoryEntity,
  ): Promise<InventoryEntity>;

  deleteInventory(id: string): Promise<void>;

  getInventory(id: string, include?: any): Promise<InventoryEntity>;

  getInventoryCost(farmId: string): Promise<InventoryRevenue>;
}
@Injectable()
export class InventoryRepo
  extends BaseRepository<InventoryEntity>
  implements IInventoryRepo
{
  constructor(
    public prisma: PrismaService,
    public prismaRepo: PrismaRepository,
    private prismaQuery: PrismaQueryExecute,
    private queryBuild: QueryBuilder,
  ) {
    super(prismaQuery, prisma.inventory);
  }

  async createInventory(
    inventory: CreateInventoryEntity,
  ): Promise<InventoryEntity> {
    return this.createOne(
      this.queryBuild.CreateBuilder().Data(inventory).Include({
        product: true,
      }),
    );
  }

  async getAllInventory(
    farmId: string,
    subCategoryName?: string,
  ): Promise<InventoryEntity[]> {
    if (subCategoryName) {
      // TODO: Invoke product subcategory method here
      const subcategory: InventoryLookupResponseDto[] =
        await this.prismaRepo.findMany(
          this.prisma.productSubCategory,
          { name: subCategoryName },
          {
            id: true,
            products: {
              select: {
                id: true,
                name: true,
                unit: true,
                inventories: {
                  where: { farmId },
                },
              },
            },
          },
          {
            createdDate: 'desc',
          },
          // { products: { include: { inventories: { where: { farmId } } } } },
        );

      let inventories: InventoryEntity[] = [];
      subcategory.map((sub) => {
        sub.products.map((product) => {
          inventories = [
            ...inventories,
            ...product.inventories.map((inv) => {
              return {
                ...inv,
                name: product.name,
                unit: product.unit,
              } as InventoryEntity;
            }),
          ];
        });
      });

      return inventories;
    }

    return await this.findMany(
      this.queryBuild
        .FindBuilder()
        .Where({ farmId })
        .Include({
          product: {
            select: {
              name: true,
              unit: true,
            },
          },
        })
        .OrderBy({
          createdDate: 'desc',
        }),
    );
  }

  async updateInventory(
    id: string,
    inventory: UpdateInventoryEntity,
  ): Promise<InventoryEntity> {
    const inv: InventoryEntity = await this.updateById(
      this.queryBuild
        .UpdateByIdBuilder()
        .Id(id)
        .Data(inventory)
        .Include({ product: true }),
    );

    // TODO: Add product service method here
    const product: ProductEntity = await this.prismaRepo.findUnique(
      this.prisma.product,
      { id: inv.productId },
    );
    return {
      ...inv,
      unit: product.unit,
    };
  }

  async deleteInventory(id: string): Promise<void> {
    return this.deleteOne(this.queryBuild.DeleteOneBuilder().Where({ id }));
  }

  async getInventory(
    id: string,
    include: any = undefined,
  ): Promise<InventoryEntity> {
    return this.findOne(
      this.queryBuild.FindOneBuilder().Where({ id }).Include(include),
    );
  }

  async getInventoryByProductId(productId: string): Promise<InventoryEntity> {
    return this.findOne(this.queryBuild.FindOneBuilder().Where({ productId }));
  }

  async getInventoryByProductIds(
    productIds: string[],
  ): Promise<InventoryEntity[]> {
    return await this.aggregate(
      this.queryBuild.Aggregate().Match({ productId: { $in: productIds } }),
    );
  }

  async getInventoryCost(farmId: string): Promise<InventoryRevenue> {
    const inventory = await this.aggregate(
      this.queryBuild
        .Aggregate()
        .Match({
          farmId: farmId,
        })
        .Group({
          _id: null,
          sum: {
            $sum: '$cost',
          },
        }),
    );

    let total = 0;
    if (inventory.length > 0) {
      total = inventory[0].sum;
    }

    return {
      total: total,
    };
  }

  async addFileToInventory(inventoryID: string, file: any) {
    return this.prismaRepo.update(
      this.prisma.inventory,
      { id: inventoryID },
      {
        files: { push: file },
      },
    );
  }

  async deleteInvoice(inventoryId: string, uploadId: any): Promise<any> {
    return this.prisma.$runCommandRaw({
      update: 'Inventory',
      updates: [
        {
          q: {
            _id: { $oid: inventoryId },
          },
          u: {
            $pull: {
              files: {
                uploadId: uploadId,
              },
            },
          },
          multi: true,
        },
      ],
    });
  }
}
