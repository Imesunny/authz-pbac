import { Injectable } from '@nestjs/common';
import {
  CreateSaleEntity,
  InvoiceItemEntity,
  SaleAggregateEntity,
  SaleAggregateItemEntity,
  SaleEntity,
  SaleInvoiceAggregateEntity,
  SaleInvoiceEntity,
  SaleItemEntity,
  UpdateSaleInvoiceEntity,
} from '@sale/entity/sale.entity';
import {
  CreateSaleInvoiceDTO,
  CreateSaleOrderDTO,
  InvoiceItemAggDTO,
  SaleAggregateDTO,
  saleAggregateItemDTO,
  SaleDTO,
  SaleInvoiceAggregateDTO,
  SaleItem,
  UpdateSaleInvoiceDTO,
} from '@sale/dto/sale.dto';
import { RequestContext } from '@shared/context/context.request';
import { v4 as uuid } from 'uuid';
import {
  getDateFromMongoDate,
  getMongoID,
  mongoIDType,
  newMongoID,
  toMongoId,
} from '@database/mng-utils';
import { SaleOrderStatus } from '@sale/const';
import { AddressMapper } from '@shared/mapper/address.mapper';
import { LegalEntity } from '@customer/entity/customer.entity';
import { AddressEntity } from '@shared/entity/address.entity';

@Injectable()
export class SaleOrderMapper {
  constructor(
    private context: RequestContext,
    private addressMap: AddressMapper,
  ) {}
  createSaleDTOtoEntity(
    farmId: string,
    dto: CreateSaleOrderDTO,
  ): CreateSaleEntity {
    return {
      customerId: dto.customerId,
      paymentMode: dto.paymentMode,
      organisationId: this.context.getOrganisationId(),
      status: SaleOrderStatus.OVERDUE,
      farmId: farmId,
      placeOfSupply: dto.placeOfSupply,
      orderDate: dto.orderDate,
      shipmentDate: dto.shipmentDate ? dto.shipmentDate : null,
      paymentReceived: dto.paymentReceived ? dto.paymentReceived : false,
      billingAddress: this.addressMap.toEntity(dto.billingAddress)!,
      shippingAddress: this.addressMap.toEntity(dto.shippingAddress)!,
      item: this.saleItemDTOTOEntity(dto.item),
      legal: dto.legal,
      terms: dto.terms,
    };
  }

  saleItemDTOTOEntity(item: SaleItem[]): SaleItemEntity[] {
    const entities: SaleItemEntity[] = [];

    for (let dto of item) {
      entities.push({
        cropId: dto.cropId,
        cropPrice: dto.cropPrice,
        quantity: dto.quantity,
        unit: dto.unit,
        hsn: dto.hsn,
      });
    }

    return entities;
  }

  saleOrderEntityToDTO(entity: SaleEntity): SaleDTO {
    return {
      id: entity.id,
      customerId: entity.customerId,
      item: entity.item,
      terms: entity.terms,
      paymentMode: entity.paymentMode,
      orderDate: entity.orderDate,
      shipmentDate: entity.shipmentDate,
      paymentReceived: entity.paymentReceived,
      organisationId: entity.organisationId,
      farmId: entity.farmId,
      status: entity.status,
      billingAddress: entity.billingAddress,
      shippingAddress: entity.shippingAddress,
      legal: entity.legal,
    };
  }

  SaleAggregateEntitiesToDTOs(
    entities: SaleAggregateEntity[],
  ): SaleAggregateDTO[] {
    const saleDTOs: SaleAggregateDTO[] = [];

    for (const entity of entities) {
      saleDTOs.push(this.SaleAggregateEntityToDTO(entity));
    }

    return saleDTOs;
  }

  SaleAggregateEntityToDTO(entity: SaleAggregateEntity): SaleAggregateDTO {
    return {
      id: getMongoID(entity._id),
      customerId: getMongoID(entity.customerId),
      status: entity.status,
      terms: entity.terms,
      customer: entity.customer
        ? {
            customerId: getMongoID(entity.customer._id),
            name: entity.customer.name,
            ownerName: entity.customer.ownerName,
          }
        : null,
      item: this.saleAggregateItemEntityTODto(entity.item),
      paymentMode: entity.paymentMode,
      orderDate: entity.orderDate,
      placeOfSupply: entity.placeOfSupply,
      shipmentDate: entity.shipmentDate,
      paymentReceived: entity.paymentReceived,
      organisationId: entity.organisationId,
      farmId: entity.farmId,
      legal: entity.legal,
      billingAddress: this.addressMap.toDTO(entity.billingAddress),
      shippingAddress: this.addressMap.toDTO(entity.shippingAddress),
    };
  }

  saleAggregateItemEntityTODto(
    entities: SaleAggregateItemEntity[],
  ): saleAggregateItemDTO[] {
    const dtos: saleAggregateItemDTO[] = [];
    for (const item of entities) {
      dtos.push({
        crop: item.crop
          ? {
              subCategoryId: item.crop?.subCategoryId
                ? getMongoID(item.crop.subCategoryId)
                : '',
              name: item.crop?.name,
            }
          : null,
        cropId: getMongoID(item.cropId),
        quantity: item.quantity,
        cropPrice: item.cropPrice,
        unit: item.unit,
        hsn: item.hsn,
      });
    }

    return dtos;
  }

  static toSaleInvoiceDTO(entity: SaleInvoiceEntity): CreateSaleInvoiceDTO {
    return {
      customerId: entity.customerId,
      billingAddress: entity.billingAddress,
      shippingAddress: entity.shippingAddress,
      customerAddress: entity.customerAddress,
      legal: entity.legal,
      terms: entity.terms,
      placeOfSupply: entity.placeOfSupply,
      items: entity.items,
      customerEmail: entity.customerEmail,
      farmId: entity.farmId,
      status: entity.status,
      saleId: entity.saleId,
      invoiceDate: entity.invoiceDate,
      invoiceNumber: entity.invoiceNumber,
      dueDate: entity.dueDate,
      balanceDue: entity.balanceDue,
      organisationId: entity.organisationId,
      customerContact: entity.customerContact,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      bankDetail: entity.bankDetail,
    };
  }

  static SaleItemEntityToInvoiceItemEntity(
    saleItemEntities: SaleItemEntity[],
  ): InvoiceItemEntity[] {
    const invoiceItemEntities: InvoiceItemEntity[] = [];

    for (const saleItem of saleItemEntities) {
      invoiceItemEntities.push({
        qty: saleItem.quantity,
        price: saleItem.cropPrice,
        unit: saleItem.unit,
        hsn: saleItem.hsn,
        cropId: saleItem.cropId,
      });
    }

    return invoiceItemEntities;
  }

  static toSaleInvoiceDTOs(
    entities: SaleInvoiceEntity[],
  ): CreateSaleInvoiceDTO[] {
    const dtos: CreateSaleInvoiceDTO[] = [];

    for (const entity of entities) {
      dtos.push({
        customerId: entity.customerId,
        billingAddress: entity.billingAddress,
        shippingAddress: entity.shippingAddress,
        customerAddress: entity.customerAddress,
        items: entity.items,
        legal: entity.legal,
        terms: entity.terms,
        customerEmail: entity.customerEmail,
        farmId: entity.farmId,
        status: entity.status,
        saleId: entity.saleId,
        invoiceDate: entity.invoiceDate,
        dueDate: entity.dueDate,
        organisationId: entity.organisationId,
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt,
        customerContact: entity.customerContact,
        invoiceNumber: entity.invoiceNumber,
        balanceDue: entity.balanceDue,
        placeOfSupply: entity.placeOfSupply,
        bankDetail: entity.bankDetail,
      });
    }

    return dtos;
  }

  toInvoiceAggEntitytoDTO(
    entity: SaleInvoiceAggregateEntity,
  ): SaleInvoiceAggregateDTO {
    return {
      items: entity.items.map((item): InvoiceItemAggDTO => {
        return {
          qty: item.qty,
          price: item.price,
          unit: item.unit,
          hsn: item.hsn,
          cropId: getMongoID(item.cropId),
          crop: {
            name: item.crop.name,
            unit: item.crop.unit,
          },
        };
      }),
      customer: {
        name: entity.customer.name,
        ownerName: entity.customer.ownerName,
        phoneNumber: entity.customer.phoneNumber,
        customerEmail: entity.customer.email,
      },
      customerId: entity.customerId,
      terms: entity.terms,
      organisationId: entity.organisationId,
      farmId: entity.farmId,
      status: entity.status,
      orderDate: entity.orderDate,
      legal: entity.legal,
      invoiceNumber: entity.invoiceNumber,
      saleId: getMongoID(entity.saleId),
      shipmentDate: entity.shipmentDate,
      placeOfSupply: entity.placeOfSupply,
      invoiceDate: entity.invoiceDate,
      dueDate: entity.dueDate,
      createdAt: getDateFromMongoDate(entity.createdAt),
      updatedAt: getDateFromMongoDate(entity.updatedAt),
      billingAddress: this.addressMap.toDTO(entity.billingAddress),
      shippingAddress: this.addressMap.toDTO(entity.shippingAddress),
      customerAddress: this.addressMap.toDTO(entity.customerAddress),
      bankDetail: entity.bankDetail,
    };
  }

  toUpdateSaleInvoice(dto: UpdateSaleInvoiceDTO): UpdateSaleInvoiceEntity {
    return {
      shipmentDate: dto.shipmentDate,
      billingAddress: dto.billingAddress,
      shippingAddress: dto.shippingAddress,
      customerEmail: dto.customerEmail,
      customerAddress: dto.customerAddress,
      legal: dto.legal,
      status: dto.status,
      invoiceDate: dto.invoiceDate,
      dueDate: dto.dueDate,
      customerContact: dto.customerContact,
      terms: dto.terms,
      balanceDue: dto.balanceDue,
      placeOfSupply: dto.placeOfSupply,
      bankDetail: dto.bankDetail,
    };
  }
}
