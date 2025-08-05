import { BaseModel } from "sjs-base-model";

class LifeCycleModel extends BaseModel {
  id = null;

  name = null;

  description = null;

  workflowInstanceId = null;

  inventoryId = null;

  organisationId = null;

  farmId = null;

  polyhouseId = null;

  batchPrefix = null;

  completedBy = null;

  startedBy = null;

  createdBy = null;

  updatedBy = null;

  qty = null;

  startedOn = null;

  createdDate = null;

  updatedDate = null;

  completedOn = null;

  workflowInstanceSteps = null;

  status = null;

  isCompleted = null;

  unit = null;

  batches = null;

  inventory = null;

  expectedInventory = 0;

  expectedInventoryPrice = 0;

  unUsedInventory = 0;

  unUsedInventoryPrice = 0;

  usedInventory = 0;

  usedInventoryPrice = 0;

  recentMovedStage = null;

  constructor(data: Partial<LifeCycleModel>) {
    super();
    this.update(data);
  }
}

export default LifeCycleModel;
