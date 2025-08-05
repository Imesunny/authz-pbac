import api from "@/utilities/api";
import { getToModel } from "@/utilities/effectUtility";
import SoilHealthModel from "./models/soilHealthModel";
import SoilHealthDetailsModel from "./models/soilHealthDetailsModel";

export default class SoilHealthEffects {
  static requestSoilHealthTestOrders(params: Record<string, string>) {
    return getToModel(SoilHealthModel, api.SOIL_HEALTH_TEST_ORDERS, params);
  }
  static requestSoilHealthTestDetails(id: string) {
    return getToModel(
      SoilHealthDetailsModel,
      api.SOIL_HEALTH_TEST_DETAILS.replace(":testId", id)
    );
  }
}
