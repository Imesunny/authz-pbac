import { BaseModel } from "sjs-base-model";

class FarmMetricsModel extends BaseModel {
  polyhouses = null;
  reservoirs = null;
  nurseries = null;
  zones = null;
  farmUtilization = null;
  availableInventory = null;
  overdueTasks = null;
  alarms = null;
  constructor(data: Partial<FarmMetricsModel>) {
    super();
    this.update(data);
  }
}

export default FarmMetricsModel;
