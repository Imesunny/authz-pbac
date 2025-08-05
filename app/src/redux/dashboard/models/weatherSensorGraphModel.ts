import { BaseModel } from "sjs-base-model";

class WeatherSensorGraphModel extends BaseModel {
  uiLabel = null;
  unit = null;
  parameterId = null;
  sensorId = null;
  labels = [];
  values = [];
  cumulativeData = null;
  stackedData = null;
  stackedLabels = null;

  constructor(data: Partial<WeatherSensorGraphModel>) {
    super();
    this.update(data);
  }
}

export default WeatherSensorGraphModel;
