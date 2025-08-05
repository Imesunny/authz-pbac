import {
  IsString,
  IsEnum,
  IsNumber,
  IsBoolean,
  IsInt,
  Min,
  IsOptional,
  ValidateNested,
  IsNotEmptyObject,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
import { AddressDTO, CreateAddressDTO } from '@shared/dto/dto';
import { Type } from 'class-transformer';
import { InvoiceItemEntity } from '@sale/entity/sale.entity';
import { SaleInvoiceStatus, SaleOrderStatus } from '@sale/const';
import { BankDetail, Legal } from '@customer/dto/customer.dto';
import { mongoDateType, mongoIDType } from '@database/mng-utils';
import { LegalEntity } from '@customer/entity/customer.entity';
import { AddressEntity } from '@shared/entity/address.entity';

export enum PaymentMode {
  Cash = 'Cash',
  Online = 'Online',
}

export class CreateSaleOrderDTO {
  @IsString()
  customerId: string;

  @IsOptional()
  @IsString()
  placeOfSupply: string;

  @IsOptional()
  @IsString()
  terms: string;

  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => SaleItem)
  item: SaleItem[];

  @IsEnum(PaymentMode)
  paymentMode: PaymentMode;

  @IsInt()
  @Min(0)
  orderDate: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  shipmentDate?: number;

  @IsBoolean()
  @IsOptional()
  paymentReceived?: boolean;

  @ValidateNested()
  @IsNotEmptyObject()
  @Type(() => CreateAddressDTO)
  shippingAddress: CreateAddressDTO;

  @ValidateNested()
  @IsNotEmptyObject()
  @Type(() => CreateAddressDTO)
  billingAddress: CreateAddressDTO;

  @Type(() => Legal)
  legal?: Legal;
}

export class SaleDTO {
  id: string;
  customerId: string;
  organisationId: string;
  farmId: string;
  paymentReceived: boolean;
  paymentMode: PaymentMode;
  orderDate: number;
  item: SaleItem[];
  status: SaleOrderStatus;
  shipmentDate: number | null;
  billingAddress: CreateAddressDTO;
  shippingAddress: CreateAddressDTO;
  legal: Legal;
  terms: string;
}

export class SaleItem {
  @IsString()
  cropId: string;

  @IsNumber()
  @Min(0)
  cropPrice: number;

  @IsNumber()
  @Min(0)
  quantity: number;

  @IsString()
  unit: string;

  @IsString()
  @IsOptional()
  hsn?: string;
}

export class SaleAggregateDTO {
  id: string;
  customerId: string;
  organisationId: string;
  farmId: string;
  placeOfSupply: string;
  paymentReceived: boolean;
  paymentMode: PaymentMode;
  orderDate: number;
  status: string;
  legal: Legal;
  terms: string;
  shipmentDate: number | null;
  customer?: {
    customerId: string;
    name: string;
    ownerName: string;
  } | null;
  item: saleAggregateItemDTO[];
  billingAddress: AddressDTO | null;
  shippingAddress: AddressDTO | null;
}

export class saleAggregateItemDTO {
  crop?: {
    subCategoryId: string;
    name: string;
  } | null;
  cropId: string;
  quantity: number;
  cropPrice: number;
  unit: string;
  hsn: string;
}

export class UpdateSaleDTO {
  @IsOptional()
  @IsString()
  customerId?: string;

  @IsOptional()
  @IsString()
  terms: string;

  @IsArray()
  @IsOptional()
  @ValidateNested()
  @Type(() => SaleItem)
  item: SaleItem[];

  @IsOptional()
  @IsEnum(PaymentMode)
  paymentMode?: PaymentMode;

  @IsOptional()
  @IsInt()
  @Min(0)
  orderDate?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  shipmentDate?: number;

  @IsBoolean()
  @IsOptional()
  paymentReceived?: boolean;

  @ValidateNested()
  @Type(() => CreateAddressDTO)
  shippingAddress?: CreateAddressDTO;

  @ValidateNested()
  @Type(() => CreateAddressDTO)
  billingAddress?: CreateAddressDTO;

  @Type(() => Legal)
  legal?: Legal;
}

export class CreateSaleInvoiceDTO {
  shippingAddress: AddressDTO;
  billingAddress: AddressDTO;
  customerAddress: AddressDTO;
  legal: Legal;
  terms: string;
  customerId: string;
  invoiceNumber?: string;
  balanceDue?: number;
  placeOfSupply?: string;
  items: InvoiceItemEntity[];
  customerEmail?: string;
  customerContact?: string;
  farmId: string;
  status: SaleInvoiceStatus;
  saleId: string;
  invoiceDate: number;
  dueDate: number;
  organisationId: string;
  bankDetail: BankDetail;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdateSaleInvoiceDTO {
  shippingAddress?: AddressDTO;
  billingAddress?: AddressDTO;
  customerAddress?: AddressDTO;
  legal?: Legal;
  contactNumber?: string;
  customerEmail?: string;
  @IsEnum(SaleInvoiceStatus)
  @IsOptional()
  status?: SaleInvoiceStatus;
  invoiceDate?: number;
  dueDate?: number;
  customerContact?: string;
  terms?: string;
  balanceDue?: number;
  placeOfSupply?: string;
  bankDetail?: BankDetail;
  shipmentDate?: number;
}

export class SaleInvoiceAggregateDTO {
  items: InvoiceItemAggDTO[];
  organisationId: string;
  farmId: string;
  status: string;
  customerId: string;
  orderDate: number;
  legal: LegalEntity;
  saleId: string;
  shipmentDate: number;
  placeOfSupply: string;
  terms: string;
  invoiceDate: number;
  invoiceNumber: string;
  dueDate: number;
  createdAt: string;
  customer: InvoiceCustomerDTO;
  updatedAt: string;
  billingAddress: AddressEntity | null;
  shippingAddress: AddressEntity | null;
  customerAddress: AddressEntity | null;
  bankDetail: BankDetail;
}

export class InvoiceCustomerDTO {
  name: string;
  ownerName: string;
  phoneNumber: string;
  customerEmail: string;
}

export class InvoiceItemAggDTO {
  qty: number;
  price: number;
  unit: string;
  hsn: string;
  cropId: string;
  crop: {
    name: string;
    unit: string;
  };
}
