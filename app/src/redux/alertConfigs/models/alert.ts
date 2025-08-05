import { BaseModel } from "sjs-base-model";

export class AlertModel extends BaseModel {
  id = null;
  alertConfigId = null;
  alertConfigName = null;
  organisationId = null;
  farmId = null;
  message = null;
  history = null;
  seen = null;

  constructor(data: Partial<AlertModel>) {
    super();
    this.update(data);
  }
}
