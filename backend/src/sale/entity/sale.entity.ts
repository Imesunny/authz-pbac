import { PaymentMode } from '@sale/dto/sale.dto';
import { AddressEntity } from '@shared/entity/address.entity';
import { AddressDTO, CreateAddressDTO } from '@shared/dto/dto';
import {
  getDateFromMongoDate,
  mongoDateType,
  mongoIDType,
} from '@database/mng-utils';
import { SaleInvoiceStatus, SaleOrderStatus } from '@sale/const';
import { BankDetail, LegalEntity } from '@customer/entity/customer.entity';

export class SaleEntity {
  id: string;
  customerId: string;
  organisationId: string;
  placeOfSupply: string;
  farmId: string;
  status: SaleOrderStatus;
  paymentMode: PaymentMode;
  orderDate: number;
  shipmentDate: number | null;
  paymentReceived: boolean;
  item: SaleItemEntity[];
  billingAddress: AddressEntity;
  shippingAddress: AddressEntity;
  customerAddress: AddressEntity;
  bankDetail: BankDetail;
  legal: LegalEntity;
  terms: string;
}

export class SaleItemEntity {
  cropId: string;
  cropPrice: number;
  quantity: number;
  unit: string;
  hsn?: string;
}

export class SaleInvoiceEntity {
  billingAddress: AddressEntity;
  shippingAddress: AddressEntity;
  customerAddress: AddressEntity;
  legal: LegalEntity;
  customerId: string;
  items: InvoiceItemEntity[];
  customerEmail?: string;
  customerContact?: string;
  terms: string;
  invoiceNumber?: string;
  balanceDue?: number;
  placeOfSupply?: string;
  farmId: string;
  status: SaleInvoiceStatus;
  saleId: string;
  invoiceDate: number;
  dueDate: number;
  bankDetail: BankDetail;
  organisationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdateSaleInvoiceEntity {
  billingAddress?: AddressEntity;
  shippingAddress?: AddressEntity;
  customerAddress?: AddressEntity;
  customerContact?: string;
  legal?: LegalEntity;
  terms?: string;
  balanceDue?: number;
  placeOfSupply?: string;
  customerEmail?: string;
  status?: SaleInvoiceStatus;
  invoiceDate?: number;
  shipmentDate?: number;
  dueDate?: number;
  bankDetail?: BankDetail;
}

export class InvoiceItemEntity {
  qty: number;
  price: number;
  unit?: string;
  hsn?: string;
  cropId: string;
}

export class CreateSaleEntity {
  customerId: string;
  organisationId: string;
  farmId: string;
  status: SaleOrderStatus;
  paymentMode: PaymentMode;
  paymentReceived: boolean;
  shipmentDate: number | null;
  orderDate: number;
  item: SaleItemEntity[];
  legal?: LegalEntity;
  placeOfSupply: string;
  billingAddress?: AddressEntity;
  shippingAddress?: AddressEntity;
  customerAddress?: AddressEntity;
  bankDetail?: BankDetail;
  terms?: string;
}

export class SaleAggregateEntity {
  _id: mongoIDType;
  customerId: mongoIDType;
  organisationId: string;
  farmId: string;
  status: string;
  placeOfSupply: string;
  paymentReceived: boolean;
  paymentMode: PaymentMode;
  cropPrice: number;
  terms: string;
  quantity: number;
  orderDate: number;
  item: SaleAggregateItemEntity[];
  shipmentDate: number | null;
  billingAddress: AddressEntity;
  shippingAddress: AddressEntity;
  legal: LegalEntity;
  customer?: {
    _id: mongoIDType;
    name: string;
    ownerName: string;
  } | null;
}

export class SaleAggregateItemEntity {
  crop?: {
    subCategoryId: mongoIDType;
    name: string;
  } | null;
  cropId: mongoIDType;
  quantity: number;
  cropPrice: number;
  unit: string;
  hsn: string;
}

export class SaleInvoiceAggregateEntity {
  items: InvoiceItemAggEntity[];
  organisationId: string;
  customerId: string;
  farmId: string;
  status: string;
  orderDate: number;
  legal: LegalEntity;
  customer: InvoiceEntityCustomer;
  saleId: mongoIDType;
  shipmentDate: number;
  placeOfSupply: string;
  invoiceNumber: string;
  terms: string;
  invoiceDate: number;
  dueDate: number;
  createdAt: mongoDateType;
  updatedAt: mongoDateType;
  billingAddress: AddressEntity;
  shippingAddress: AddressEntity;
  customerAddress: AddressEntity;
  bankDetail: BankDetail;
}

export class InvoiceEntityCustomer {
  name: string;
  ownerName: string;
  phoneNumber: string;
  email: string;
}

export class InvoiceItemAggEntity {
  qty: number;
  price: number;
  unit: string;
  hsn: string;
  cropId: mongoIDType;
  crop: {
    _id: mongoIDType;
    name: string;
    unit: string;
  };
}
