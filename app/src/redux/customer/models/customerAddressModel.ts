import { BaseModel } from "sjs-base-model";

export default class CustomerAddressModel extends BaseModel {
  id = null;

  state = null;

  pinCode = null;

  area = null;

  city = null;

  country = null;

  type = null;

  constructor(data: Partial<CustomerAddressModel>) {
    super();
    this.update(data);
  }
}
