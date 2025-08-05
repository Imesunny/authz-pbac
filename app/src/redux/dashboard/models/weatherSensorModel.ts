import { BaseModel } from "sjs-base-model";

class WeatherSensor extends BaseModel {
  id = null;
  sensorId = null;
  deviceId = null;
  sensorComponent = null;
  version = null;
  iotDeviceVersion = null;
  provider = null;
  category = null;
  zoneId = null;
  isManual = null;
  organisationId = null;
  location = null;
  createdBy = null;
  updatedBy = null;
  createdDate = null;
  updatedDate = null;
  parameters = [];

  constructor(data: Partial<WeatherSensor>) {
    super();
    this.update(data);
  }
}

export default WeatherSensor;
