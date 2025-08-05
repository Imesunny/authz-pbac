import { BaseModel } from "sjs-base-model";

class FarmCostModal extends BaseModel {
  inventoryCost = {
    total: null,
  };
  expectedHarvestRevenue = {
    total: null,
  };
  saleRevenue = {
    total: null,
  };

  constructor(data: Partial<FarmCostModal>) {
    super();
    this.update(data);
  }
}

export default FarmCostModal;
