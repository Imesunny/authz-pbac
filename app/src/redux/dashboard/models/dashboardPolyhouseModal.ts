import { BaseModel } from "sjs-base-model";

class DashboardPolyhouseModal extends BaseModel {
  polyhouseSensors = null;

  constructor(data: Partial<DashboardPolyhouseModal>) {
    super();
    this.update(data);
  }
}

export default DashboardPolyhouseModal;
