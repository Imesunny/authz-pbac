import { BaseModel } from "sjs-base-model";

class DeviceConfigModal extends BaseModel {
  dosing = null;

  calibrations = null;

  overrides = null;

  alarms = null;

  clockSettings = null;

  configurations = null;

  externalAlaram = null;

  gpios = null;

  irrigationStations = {
    startion1: {
      duration: "10:23:12",
      interval: "10:01:10",
    },
  };

  constructor(data: Partial<DeviceConfigModal>) {
    super();
    this.update(data);
  }
}

export default DeviceConfigModal;
