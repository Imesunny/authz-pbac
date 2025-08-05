import { address, BankDetail, Customer } from "../customer/types";
import { Inventory } from "../inventory/types";

export type sale = {
  id?: string;
  customerId: string;
  customer?: Customer;
  crop: string;
  organisationId?: string;
  farmId: string;
  paymentReceived: boolean;
  paymentMode: "Cash";
  cropPrice: number;
  orderDate: number;
  shipmentDate: number;
  status: SaleOrderStatus;
  shippingAddress: address;
  billingAddress: address;
  item: SaleItem[];
  key?: string;
  legal: {
    fssai: string;
    gst: string;
    pan: string;
    tan: string;
  };
};
export type saleInvoice = {
  id: string;
  updatedAt: string;
  invoiceNumber: string;
  createdAt: string;
  organisationId: string;
  status: string;
  saleId: string;
  farmId: string;
  customerEmail: string;
  dueDate: number | string;
  invoiceDate: number | string;
  shipmentDate: number | string;
  placeOfSupply: string;
  orderDate: number | string;
  tax: number;
  terms: string;
  billingAddress: address;
  shippingAddress: address;
  customerAddress: address;
  customer: Customer;
  bankDetail: BankDetail;
  items: {
    cropId: string;
    crop?: Inventory;
    unit?: string;
    hsn?: string;
    qty: string;
    price: number;
  }[];
  legal: {
    fssai: string;
    gst: string;
    pan: string;
    tan: string;
  };
};
export type saleInvoiceField = {
  status: string;
  id: string;
  dueDate: number | string;
  invoiceDate: number | string;
  shipmentDate?: number | string;
  placeOfSupply: string;
  orderDate?: number | string;
  terms: string;
  billingAddress: address;
  shippingAddress: address;
  customerAddress: address;
  legal?: {
    fssai: string;
    gst: string;
    pan: string;
    tan: string;
  };
  fssai?: string;
  gst?: string;
  pan?: string;
  tan?: string;
  bankDetail: BankDetail;
  bankName?: string;
  accountNo?: string;
  ifscCode?: string;
  branch?: string;
};

export type saleFieldPayload = {
  customerId: string;
  cropId: string;
  cropPrice: number;
  quantity: number;
  paymentMode: "Cash";
  orderDate: number | string;
  shipmentDate: number | string;
  gstNumber: string;
  placeOfSupply: string;
  terms: string;
  paymentReceived: boolean;
  shippingAddress: address;
  billingAddress: address;
  fssai: string;
  gst: string;
  pan: string;
  tan: string;
};

export type SaleItem = {
  cropId: string;
  cropPrice: number | string;
  quantity: number | string;
  crop?: Inventory;
  unit?: string;
  hsn?: string;
};

export type salePayload = {
  customerId: string;
  paymentMode: "Cash";
  orderDate: number | string;
  shipmentDate: number | string;
  gstNumber: string;
  terms?: string;
  placeOfSupply?: string;
  paymentReceived: boolean;
  shippingAddress: address;
  billingAddress: address;
  item: SaleItem[];
  legal: {
    fssai: string;
    gst: string;
    pan: string;
    tan: string;
  };
};

export enum SaleOrderStatus {
  OPEN = "open",
  CLOSED = "closed",
  OVERDUE = "overdue",
}

export enum SaleInvoiceStatus {
  DRAFT = "draft",
  PAID = "paid",
  UNPAID = "unpaid",
  VOID = "void",
}

export const SaleInvoiceStatusOptions = [
  {
    label: "Draft",
    value: "draft",
  },
  {
    label: "Paid",
    value: "paid",
  },
  {
    label: "Unpaid",
    value: "unpaid",
  },
  {
    label: "Void",
    value: "void",
  },
];
