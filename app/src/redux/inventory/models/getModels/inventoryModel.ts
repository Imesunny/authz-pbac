import { BaseModel } from "sjs-base-model";
import { FileModel } from "./fileModel";

export default class InventoryModel extends BaseModel {
  inventoryId = null;
  productId = null;
  name = null;
  farmId = null;
  description = null;
  provider = null;
  quantity = null;
  unit = null;
  used = null;
  wastage = null;
  createdBy = null;
  updatedBy = null;
  createdDate = null;
  updatedDate = null;
  cost = null;
  time = null;
  files = [FileModel];

  constructor(data: Partial<InventoryModel>) {
    super();
    this.update(data);
  }
}
