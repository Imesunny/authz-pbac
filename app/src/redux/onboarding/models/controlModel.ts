import { BaseModel } from "sjs-base-model";

class ControlModal extends BaseModel {
  // controlId = null;

  // areaType = null;
  // componentId = null;
  // gpio = null;
  // areaId = null;
  // farmId = null;
  // polyhouseId = null;
  // active = null;
  // label = null;
  // description = null;
  // areaName = null;

  control = null;
  queueItems = null;
  errors = null;

  constructor(data: Partial<ControlModal>) {
    super();
    this.update(data);
  }
}

export default ControlModal;
