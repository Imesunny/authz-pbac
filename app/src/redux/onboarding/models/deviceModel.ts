import { BaseModel } from "sjs-base-model";

class DeviceModel extends BaseModel {
  id = null;

  deviceName = null;

  version = null;

  status = null;

  skus = null;

  createdAt = null;

  updatedAt = null;

  networkDevice = null;

  manufacturingDetails = null;

  sensors = null;

  settings = null;

  constructor(data: Partial<DeviceModel>) {
    super();
    this.update(data);
  }
}

export default DeviceModel;
