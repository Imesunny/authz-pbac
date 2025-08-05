import PolyhouseModel from "@/redux/polyhouse/models/polyhouseModel";
import { BaseModel } from "sjs-base-model";

class FarmModel extends BaseModel {
  farmId = null;

  id = null;

  organisationId = null;

  name = null;

  area = null;

  cultivableArea = null;

  location = null;

  polyhouses = [PolyhouseModel];

  reservoirs = null;

  nutrient = null;

  device = null;

  state = null;

  createdBy = null;

  updatedBy = null;

  createdDate = null;

  updatedDate = null;

  deviceIds = null;

  farmType = null;

  isNDVIEnabled = null;

  polygonId = null;

  constructor(data: Partial<FarmModel>) {
    super();
    this.update(data);
  }
}

export default FarmModel;
