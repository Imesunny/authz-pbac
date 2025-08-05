import { BaseModel } from "sjs-base-model";

class ParameterModel extends BaseModel {
  parameterId = null;
  uiLabel = null;
  visiblity = null;
  description = null;
  defaultValue = null;
  minValue = null;
  maxValue = null;
  currentValue = null;
  setting = null;
  isWriteable = true;
  isSchedule = true;
  scheduleCount = null;
  maxSchedule = null;
  schedule = null;
  isGraph = false;
  unit = null;
  readDataType = null;
  writeDataType = null;

  constructor(data: Partial<ParameterModel>) {
    super();
    this.update(data);
  }
}

export default ParameterModel;
