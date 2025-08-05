import { BaseModel } from "sjs-base-model";

class ControlModel extends BaseModel {
  control = null;
  queueItems = null;
  errors = null;

  constructor(data: Partial<ControlModel>) {
    super();
    this.update(data);
  }
}

export default ControlModel;
