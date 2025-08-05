import { BaseModel } from "sjs-base-model";

class IrrigationPredictionModel extends BaseModel {
  irrigationResponse = null;

  constructor(data: Partial<IrrigationPredictionModel>) {
    super();
    this.update(data);
  }
}

export default IrrigationPredictionModel;
