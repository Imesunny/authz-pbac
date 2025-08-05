import { BaseModel } from "sjs-base-model";

class PolygonModel extends BaseModel {
  id = null;

  geoJson = null;

  geo_json = null;

  name = null;

  center = null;

  area = null;

  userId = null;

  constructor(data: Partial<PolygonModel>) {
    super();
    this.update(data);
  }
}

export default PolygonModel;
