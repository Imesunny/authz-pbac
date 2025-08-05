import { BaseModel } from "sjs-base-model";

class NdviHistoricalDataModel extends BaseModel {
  dt = null;

  type = null;

  cl = null;

  dc = null;

  zoom = null;

  data = null;

  constructor(data: Partial<NdviHistoricalDataModel>) {
    super();
    this.update(data);
  }
}

export default NdviHistoricalDataModel;
