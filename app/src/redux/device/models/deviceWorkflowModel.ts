import { BaseModel } from "sjs-base-model";

class DeviceWorkflowModel extends BaseModel {
  id = "";
  name = "";
  entityId = "";
  entityType = "";
  retryCount = 0;
  farmId = "";
  orgId = "";
  deviceId = "";
  steps = [];
  createdAt = 0;
  updatedAt = 0;

  constructor(data: Partial<DeviceWorkflowModel>) {
    super();
    this.update(data);
  }
}

export default DeviceWorkflowModel;
