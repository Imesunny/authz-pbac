import { BaseModel } from "sjs-base-model";

class DeviceConfigModal extends BaseModel {
  dosing = null;

  calibration = null;

  overrides = null;

  alarms = null;

  clockSettings = null;

  gpios = null;

  configure = null;

  externalAlaram = null;

  switchScheduling = null;

  constructor(data: Partial<DeviceConfigModal>) {
    super();
    this.update(data);
  }
}

export default DeviceConfigModal;
