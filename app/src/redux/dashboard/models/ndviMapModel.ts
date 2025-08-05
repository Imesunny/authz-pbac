import { BaseModel } from "sjs-base-model";

class NdviMapModel extends BaseModel {
  dt = null;

  type = null;

  cl = null;

  dc = null;

  sun = null;

  image = null;

  data = null;

  tile = null;

  stats = null;

  constructor(data: Partial<NdviMapModel>) {
    super();
    this.update(data);
  }
}

export default NdviMapModel;
