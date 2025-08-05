import { Injectable } from '@nestjs/common';
import {
  SaleInvoiceEntity,
  UpdateSaleInvoiceEntity,
} from '@sale/entity/sale.entity';
import { BaseRepository } from '@shared/repo/base.repo';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import { toMongoId } from '@database/mng-utils';
import { SaleInvoiceStatus } from '@sale/const';

@Injectable()
export class SaleOrderInvoiceRepo extends BaseRepository<SaleInvoiceEntity> {
  constructor(
    public prisma: PrismaService,
    public prismaRepo: PrismaRepository,
    public query: PrismaQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, prisma.saleInvoice);
  }

  getSaleOrderInvoice(saleId: string) {
    return this.findOne(this.queryBuild.FindOneBuilder().Where({ saleId }));
  }
  async getSaleOrderInvoiceAgg(saleId: string): Promise<any> {
    const invoice = await this.aggregate(
      this.queryBuild
        .Aggregate()
        .Match({ saleId: toMongoId(saleId) })
        .Unwind({
          path: '$items',
          preserveNullAndEmptyArrays: true,
        })
        .Lookup({
          from: 'Product',
          localField: 'items.cropId',
          foreignField: '_id',
          as: 'items.crop',
        })
        .Lookup({
          from: 'Customer',
          localField: 'customerId',
          foreignField: '_id',
          as: 'customer',
        })
        .AddField({
          'items.crop': {
            $arrayElemAt: ['$items.crop', 0],
          },
          customer: {
            $arrayElemAt: ['$customer', 0],
          },
        })
        .Group({
          _id: '$_id',
          items: {
            $push: '$items',
          },
          organisationId: { $first: '$organisationId' },
          gstNumber: { $first: '$gstNumber' },
          farmId: { $first: '$farmId' },
          status: { $first: '$status' },
          orderDate: { $first: '$orderDate' },
          legal: { $first: '$legal' },
          saleId: { $first: '$saleId' },
          shipmentDate: { $first: '$shipmentDate' },
          placeOfSupply: { $first: '$placeOfSupply' },
          invoiceDate: { $first: '$invoiceDate' },
          dueDate: { $first: '$dueDate' },
          createdAt: { $first: '$createdAt' },
          updatedAt: { $first: '$updatedAt' },
          billingAddress: { $first: '$billingAddress' },
          shippingAddress: { $first: '$shippingAddress' },
          customerAddress: { $first: '$customerAddress' },
          invoiceNumber: { $first: '$invoiceNumber' },
          customer: { $first: '$customer' },
          bankDetail: { $first: '$bankDetail' },
          terms: { $first: '$terms' },
        }),
    );

    if (invoice.length > 0) {
      return invoice[0];
    }

    return null;
  }

  getSaleOrderInvoices(farmId: string): Promise<SaleInvoiceEntity[]> {
    return this.findMany(this.queryBuild.FindBuilder().Where({ farmId }));
  }

  createSaleOrderInvoice(saleId: string, saleOrderInvoice: any) {
    return this.createOne(
      this.queryBuild.CreateBuilder().Data(saleOrderInvoice),
    );
  }

  saleRevenueFromInvoice(farmId: string) {
    return this.aggregate(
      this.queryBuild
        .Aggregate()
        .WithTenant(false)
        .Match({
          farmId: 'fmee1ea3f4',
          status: { $in: [SaleInvoiceStatus.PAID, SaleInvoiceStatus.DRAFT] },
        })
        .Unwind({
          path: '$items',
          preserveNullAndEmptyArrays: true,
        })
        .Group({
          _id: 'farmId',
          total: {
            $sum: { $multiply: ['$items.qty', '$items.price'] },
          },
        }),
    );
  }

  async updateSaleInvoice(
    farmId: string,
    saleId: string,
    entity: UpdateSaleInvoiceEntity,
  ) {
    return this.updateOne(
      this.queryBuild
        .UpdateOneBuilder()
        .Where({
          farmId,
          saleId,
        })
        .Data(entity),
    );
  }
}
