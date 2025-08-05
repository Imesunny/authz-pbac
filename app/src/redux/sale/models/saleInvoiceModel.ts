import { BaseModel } from "sjs-base-model";

export default class SaleInvoiceModel extends BaseModel {
  updatedAt = null;

  createdAt = null;

  terms = null;

  organisationId = null;

  status = null;

  saleId = null;

  farmId = null;

  customer = null;

  dueDate = 0;

  invoiceDate = 0;

  shipmentDate = 0;

  placeOfSupply = null;

  orderDate = 0;

  billingAddress = null;

  shippingAddress = null;

  customerAddress = null;

  items = null;

  invoiceNumber = null;

  bankDetail = null;

  legal = {
    fssai: null,
    gst: null,
    pan: null,
    tan: null,
  };

  constructor(data: Partial<SaleInvoiceModel>) {
    super();
    this.update(data);
  }
}
