import { Injectable } from '@nestjs/common';
import { BaseRepository } from '@shared/repo/base.repo';
import {
  CreateSaleEntity,
  SaleAggregateEntity,
  SaleEntity,
} from '@sale/entity/sale.entity';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import { UpdateSaleDTO } from '@sale/dto/sale.dto';
import { toMongoId } from '@database/mng-utils';
import { SaleOrderStatus } from '@sale/const';

@Injectable()
export class SaleOrderRepository extends BaseRepository<SaleEntity> {
  constructor(
    public prisma: PrismaService,
    public prismaRepo: PrismaRepository,
    public query: PrismaQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, prisma.saleOrder);
  }
  async insert(createOrder: CreateSaleEntity): Promise<SaleEntity> {
    return await this.createOne(
      this.queryBuild.CreateBuilder().Data(createOrder),
    );
  }

  async updateSaleStatus(saleId: string, status: SaleOrderStatus) {
    return await this.updateOne(
      this.queryBuild
        .UpdateOneBuilder()
        .Where({ id: saleId })
        .Data({ status: status }),
    );
  }

  async getFarmSaleOrders(farmId: string): Promise<SaleAggregateEntity[]> {
    return this.aggregate(
      this.queryBuild
        .Aggregate()
        .Match({ farmId })
        .Lookup({
          from: 'Customer',
          localField: 'customerId',
          foreignField: '_id',
          as: 'customer',
        })
        .Unwind({
          path: '$item',
          preserveNullAndEmptyArrays: true,
        })
        .Lookup({
          from: 'Product',
          localField: 'item.cropId',
          foreignField: '_id',
          as: 'item.crop',
        })
        .AddField({
          'item.crop': { $arrayElemAt: ['$item.crop', 0] },
          customer: { $arrayElemAt: ['$customer', 0] },
        })
        .Group({
          _id: '$_id',
          item: {
            $push: '$item',
          },
          customerId: { $first: '$customerId' },
          organisationId: { $first: '$organisationId' },
          gstNumber: { $first: '$gstNumber' },
          farmId: { $first: '$farmId' },
          status: { $first: '$status' },
          orderDate: { $first: '$orderDate' },
          shipmentDate: { $first: '$shipmentDate' },
          paymentReceived: { $first: '$paymentReceived' },
          paymentMode: { $first: '$paymentMode' },
          createdAt: { $first: '$createdAt' },
          updatedAt: { $first: '$updatedAt' },
          billingAddress: { $first: '$billingAddress' },
          shippingAddress: { $first: '$shippingAddress' },
          customer: { $first: '$customer' },
          legal: { $first: '$legal' },
          terms: { $first: '$terms' },
          placeOfSupply: { $first: '$placeOfSupply' },
        })
        .Sort({
          createdAt: -1,
        }),
    );
  }

  async getFarmSaleOrder(farmId: string, saleId: string): Promise<SaleEntity> {
    return await this.findOne(
      this.queryBuild.FindOneBuilder().Where({ farmId: farmId, id: saleId }),
    );
  }

  async deleteFarmSaleOrder(farmId: string, saleId: string): Promise<void> {
    return await this.deleteOne(
      this.queryBuild.DeleteOneBuilder().Where({ id: saleId }),
    );
  }

  async paidSaleOrder(farmId: string): Promise<SaleEntity[]> {
    return await this.aggregate(this.queryBuild.Aggregate().Match({ farmId }));
  }

  async updateFarmSaleOrder(
    farmId: string,
    saleId: string,
    updateSale: UpdateSaleDTO,
  ): Promise<any> {
    await this.updateById(
      this.queryBuild.UpdateByIdBuilder().Id(saleId).Data(updateSale),
    );

    const sales = await this.aggregate(
      this.queryBuild
        .Aggregate()
        .Match({ farmId, _id: toMongoId(saleId) })
        .Lookup({
          from: 'Customer',
          localField: 'customerId',
          foreignField: '_id',
          as: 'customer',
        })
        .Unwind({
          path: '$item',
          preserveNullAndEmptyArrays: true,
        })
        .Lookup({
          from: 'Product',
          localField: 'item.cropId',
          foreignField: '_id',
          as: 'item.crop',
        })
        .AddField({
          'item.crop': { $arrayElemAt: ['$item.crop', 0] },
          customer: { $arrayElemAt: ['$customer', 0] },
        })
        .Group({
          _id: '$_id',
          item: {
            $push: '$item',
          },
          customerId: { $first: '$customerId' },
          organisationId: { $first: '$organisationId' },
          gstNumber: { $first: '$gstNumber' },
          farmId: { $first: '$farmId' },
          status: { $first: '$status' },
          orderDate: { $first: '$orderDate' },
          shipmentDate: { $first: '$shipmentDate' },
          paymentReceived: { $first: '$paymentReceived' },
          paymentMode: { $first: '$paymentMode' },
          createdAt: { $first: '$createdAt' },
          updatedAt: { $first: '$updatedAt' },
          billingAddress: { $first: '$billingAddress' },
          shippingAddress: { $first: '$shippingAddress' },
          customer: { $first: '$customer' },
          legal: { $first: '$legal' },
          terms: { $first: '$terms' },
          placeOfSupply: { $first: '$placeOfSupply' },
        }),
    );

    return sales[0];
  }
}
