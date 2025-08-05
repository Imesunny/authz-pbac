import { Injectable } from '@nestjs/common';
import {
  CreateSaleEntity,
  SaleAggregateEntity,
  SaleEntity,
  SaleInvoiceAggregateEntity,
  SaleInvoiceEntity,
  UpdateSaleInvoiceEntity,
} from '@sale/entity/sale.entity';
import { SaleOrderRepository } from '@sale/repo/sale.repo';
import { CustomerService } from '@customer/customer.service';
import { BadRequestHTTPException, NotFoundHTTPException } from '@error/error';
import { InventoryService } from '@inventory/inventory.service';
import { FarmService } from '@farm/farm.service';
import { UpdateSaleDTO } from '@sale/dto/sale.dto';
import { CustomerEntity } from '@customer/entity/customer.entity';
import { SaleOrderInvoiceRepo } from '@sale/repo/sale.invoice.service';
import { SaleInvoiceStatus, SaleOrderStatus } from '@sale/const';
import { RequestContext } from '@shared/context/context.request';
import { SaleOrderMapper } from '@sale/mapper/sale.mapper';
import { AddressType } from '@shared/dto/dto';
import { ProductService } from '@product/product.service';

@Injectable()
export class SaleOrderService {
  constructor(
    private readonly saleOrderRepo: SaleOrderRepository,
    private readonly saleOrderInvoice: SaleOrderInvoiceRepo,
    private customerService: CustomerService,
    private productService: ProductService,
    private inventoryService: InventoryService,
    private farmService: FarmService,
    private readonly context: RequestContext,
    private saleMapper: SaleOrderMapper,
  ) {}

  async createSaleOrder(
    createSaleEntity: CreateSaleEntity,
  ): Promise<SaleEntity> {
    const farm = await this.farmService.getFarm(createSaleEntity.farmId);
    if (!farm) {
      throw NotFoundHTTPException(
        'farm not found with id: ' + createSaleEntity.farmId,
      );
    }

    const customer = await this.customerService.getCustomer(
      createSaleEntity.customerId,
    );
    if (!customer) {
      throw NotFoundHTTPException(
        'customer not found with id: ' + createSaleEntity.customerId,
      );
    }

    const cropIdsMap: Record<string, string> = {};
    for (const cropItem of createSaleEntity.item) {
      if (!cropIdsMap[cropItem.cropId]) {
        cropIdsMap[cropItem.cropId] = cropItem.cropId;
      }
    }

    const cropIds = Object.keys(cropIdsMap);
    const products = await this.productService.getInventoryByProductIds(
      cropIds,
    );

    if (products.length !== cropIds.length) {
      throw BadRequestHTTPException('one of the crop is not valid');
    }

    return await this.saleOrderRepo.insert(createSaleEntity);
  }

  async getFarmSaleOrders(farmId: string): Promise<SaleAggregateEntity[]> {
    return await this.saleOrderRepo.getFarmSaleOrders(farmId);
  }

  async convertSale(farmId: string, saleId: string) {
    const farm = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException('farm not found with id: ' + farmId);
    }

    const sale = await this.saleOrderRepo.getFarmSaleOrder(farmId, saleId);
    if (!sale) {
      throw NotFoundHTTPException('sale not found');
    }

    await this.saleOrderRepo.updateSaleStatus(saleId, SaleOrderStatus.CLOSED);
  }

  async getFarmSaleOrder(farmId: string, saleId: string): Promise<SaleEntity> {
    const sale = await this.saleOrderRepo.getFarmSaleOrder(farmId, saleId);
    if (!sale) {
      throw NotFoundHTTPException('sale not found');
    }

    return sale;
  }

  async getFarmSaleOrderInvoice(
    farmId: string,
    saleId: string,
  ): Promise<SaleInvoiceAggregateEntity> {
    const sale: SaleEntity = await this.saleOrderRepo.getFarmSaleOrder(
      farmId,
      saleId,
    );
    if (!sale) {
      throw NotFoundHTTPException('sale not found with: ' + saleId);
    }

    if (
      sale.status === SaleOrderStatus.OPEN ||
      sale.status === SaleOrderStatus.OVERDUE
    ) {
      throw NotFoundHTTPException(
        'invoice only can be generated for converted sale',
      );
    }

    let saleInvoiceEntity = await this.saleOrderInvoice.getSaleOrderInvoice(
      saleId,
    );

    const customer = await this.customerService.getCustomer(sale.customerId);
    let customerAdd = {
      state: '',
      pinCode: '',
      area: '',
      city: '',
      country: '',
      type: AddressType.Customer,
    };

    for (const address of customer.addresses) {
      if (address.type === AddressType.Customer) {
        customerAdd = address;
      }
    }

    if (!saleInvoiceEntity) {
      const saleInvoice: SaleInvoiceEntity = {
        billingAddress: {
          type: sale.billingAddress.type,
          area: sale.billingAddress.area,
          pinCode: sale.billingAddress.pinCode,
          state: sale.billingAddress.state,
          city: sale.billingAddress.city,
          country: sale.billingAddress.country,
        },
        shippingAddress: {
          type: sale.shippingAddress.type,
          area: sale.shippingAddress.area,
          pinCode: sale.shippingAddress.pinCode,
          state: sale.shippingAddress.state,
          city: sale.shippingAddress.city,
          country: sale.shippingAddress.country,
        },
        saleId: sale.id,
        farmId: sale.farmId,
        customerId: customer.id,
        invoiceNumber: 'IN-' + Date.now().toString(),
        items: SaleOrderMapper.SaleItemEntityToInvoiceItemEntity(sale.item),
        status: SaleInvoiceStatus.DRAFT,
        invoiceDate: 0,
        placeOfSupply: sale.placeOfSupply,
        dueDate: 0,
        organisationId: this.context.getOrganisationId(),
        createdAt: new Date(),
        updatedAt: new Date(),
        legal: sale.legal,
        customerAddress: customerAdd,
        bankDetail: customer.bankDetail,
        terms: sale.terms,
      };

      saleInvoiceEntity = await this.saleOrderInvoice.createSaleOrderInvoice(
        saleId,
        saleInvoice,
      );

      await this.saleOrderRepo.updateSaleStatus(saleId, SaleOrderStatus.CLOSED);
    }

    return await this.saleOrderInvoice.getSaleOrderInvoiceAgg(saleId);
  }

  async updateSaleInvoice(
    farmId: string,
    saleId: string,
    entity: UpdateSaleInvoiceEntity,
  ) {
    const farm = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException('farm not found with id: ' + farmId);
    }

    const sale = await this.saleOrderRepo.getFarmSaleOrder(farmId, saleId);
    if (!sale) {
      throw NotFoundHTTPException('sale not found with id: ' + saleId);
    }

    const saleInvoice = await this.saleOrderInvoice.getSaleOrderInvoice(saleId);
    if (!saleInvoice) {
      throw BadRequestHTTPException('sale invoice not found for update');
    }

    await this.saleOrderInvoice.updateSaleInvoice(farmId, saleId, entity);

    return this.saleOrderInvoice.getSaleOrderInvoice(saleId);
  }

  async getFarmSaleOrderInvoices(farmId: string) {
    return await this.saleOrderInvoice.getSaleOrderInvoices(farmId);
  }

  async updateFarmSaleOrder(
    farmId: string,
    saleId: string,
    updateSale: UpdateSaleDTO,
  ): Promise<any> {
    const farm = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException('farm not found with id: ' + farmId);
    }

    if (updateSale.customerId) {
      const customer: CustomerEntity = await this.customerService.getCustomer(
        updateSale.customerId,
      );
      if (!customer) {
        throw NotFoundHTTPException(
          'customer not found for update with id: ' + updateSale.customerId,
        );
      }
    }

    const sale = await this.saleOrderRepo.getFarmSaleOrder(farmId, saleId);
    if (!sale) {
      throw NotFoundHTTPException('sale not found with id: ' + saleId);
    }

    if (sale.status === SaleOrderStatus.CLOSED) {
      throw BadRequestHTTPException("sale is closed, can't update now");
    }

    if (updateSale.item && updateSale.item.length < 1) {
      throw BadRequestHTTPException("sale items can't be empty");
    }

    return await this.saleOrderRepo.updateFarmSaleOrder(
      farmId,
      saleId,
      updateSale,
    );
  }
  async deleteFarmSaleOrder(farmId: string, saleId: string): Promise<void> {
    return await this.saleOrderRepo.deleteFarmSaleOrder(farmId, saleId);
  }

  async saleOrderRevenue(farmId: string): Promise<SaleEntity[]> {
    return await this.saleOrderRepo.paidSaleOrder(farmId);
  }
}
