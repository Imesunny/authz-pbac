import { BaseModel } from "sjs-base-model";
import SaleAddressModel from "./saleAddressModel";

export default class SaleModel extends BaseModel {
  billingAddress = SaleAddressModel;

  customer = null;

  customerId = null;

  farmId = null;

  id = null;

  item = null;

  orderDate = null;

  organisationId = null;

  paymentMode = null;

  paymentReceived = null;

  shipmentDate = null;

  placeOfSupply = null;

  terms = null;

  shippingAddress = SaleAddressModel;

  status = null;

  legal = {
    fssai: null,
    gst: null,
    pan: null,
    tan: null,
  };

  constructor(data: Partial<SaleModel>) {
    super();
    this.update(data);
  }
}
