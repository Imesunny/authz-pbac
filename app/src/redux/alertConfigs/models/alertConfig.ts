import { BaseModel } from "sjs-base-model";

export class AlertConfigModel extends BaseModel {
  alertConfigId = null;

  organisationId = null;

  name = null;

  periodicity = null;

  periodicityUnit = null;
  
  channels = null;

  subscribers = null;

  polyhouseId = null;
  
  conditions = null;

  type = null;

  isActive = null;

  createdBy = null;

  updatedBy = null;

  createdDate = null;

  updatedDate = null;

  constructor(data: Partial<AlertConfigModel>) {
    super();
    this.update(data);
  }
}