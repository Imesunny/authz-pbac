import { BaseModel } from "sjs-base-model";

class DeviceWorkflowStepsModel extends BaseModel {
  createdAt: number = 0;
  id: string = "";
  isActive: boolean = false;
  label: string = "";
  metadata: Record<string, any> = {};
  stepType: string = "";
  updatedAt: number = 0;

  constructor(data: Partial<DeviceWorkflowStepsModel>) {
    super();
    this.update(data);
  }
}

export default DeviceWorkflowStepsModel;
