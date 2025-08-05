import { BaseModel } from "sjs-base-model";
import CustomerAddressModel from "./customerAddressModel";

export default class CustomerModel extends BaseModel {
  id = null;

  name = null;

  ownerName = null;

  phoneNumber = null;

  organisationId = null;

  email = null;

  addresses = [CustomerAddressModel];

  bankDetail = {
    bankName: null,
    accountNo: null,
    ifscCode: null,
    branch: null,
  };

  legal = {
    fssai: null,
    gst: null,
    pan: null,
    tan: null,
  };

  constructor(data: Partial<CustomerModel>) {
    super();
    this.update(data);
  }
}
