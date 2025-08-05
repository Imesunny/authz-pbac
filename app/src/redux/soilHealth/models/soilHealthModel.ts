import { BaseModel } from "sjs-base-model";

class SoilHealthModel extends BaseModel {
  id = null;
  computedID = null;
  status = null;
  farmer = {
    name: null,
    id: null,
    phone: null,
    farmerReferenceCode: null,
  };
  plot = {
    id: null,
    address: null,
    plotReferenceCode: null,
  };
  testCentre = {
    id: null,
    name: null,
  };
  createdAt = null;
  test = {
    id: null,
    location: null,
    crop: null,
    testCompletedAt: null,
    results: null,
    staticRecommendation: null,
  };

  assignedOrganization = {
    id: null,
  };

  constructor(data: Partial<SoilHealthModel>) {
    super();
    this.update(data);
  }
}

export default SoilHealthModel;
