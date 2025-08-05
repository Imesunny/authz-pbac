import { BaseModel } from "sjs-base-model";

class SoilHealthDetailsModel extends BaseModel {
  id = null;
  farmer = {
    name: null,
    phone: null,
  };
  computedID = null;
  status = null;
  html = null;
  results = {};

  constructor(data: Partial<SoilHealthDetailsModel>) {
    super();
    this.update(data);
  }
}

export default SoilHealthDetailsModel;
