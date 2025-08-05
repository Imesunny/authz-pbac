import { BaseModel } from "sjs-base-model";

export default class WorkflowStageModel extends BaseModel {
  id = null;
  name = null;
  description = null;
  farmId = null;
  organisationId = null;
  createdAt = null;
  updatedAt = null;
  type = null;
  isDefault = null;

  constructor(data: Partial<WorkflowStageModel>) {
    super();
    this.update(data);
  }
}
