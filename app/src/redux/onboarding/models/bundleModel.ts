import { BaseModel } from "sjs-base-model";

class BundleModal extends BaseModel {
  id = null;

  deviceIds = null;

  createdAt = null;

  updatedAt = null;

  devices = null;

  skus = null;

  constructor(data: Partial<BundleModal>) {
    super();
    this.update(data);
  }
}

export default BundleModal;
