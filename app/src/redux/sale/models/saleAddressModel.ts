import { BaseModel } from "sjs-base-model";

export default class SaleAddressModel extends BaseModel {
  id = null;

  state = null;

  pinCode = null;

  area = null;

  city = null;

  country = null;

  type = null;

  constructor(data: Partial<SaleAddressModel>) {
    super();
    this.update(data);
  }
}
