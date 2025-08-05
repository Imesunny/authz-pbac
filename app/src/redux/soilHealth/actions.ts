import { createAction } from "@/utilities/actionUtility";

const SoilHealthActions = {
  REQUEST_SOIL_HEALTH_TEST_ORDERS: "soilHealth/REQUEST_SOIL_HEALTH_TEST_ORDERS",
  REQUEST_SOIL_HEALTH_TEST_ORDERS_FINISHED:
    "soilHealth/REQUEST_SOIL_HEALTH_TEST_ORDERS_FINISHED",
  REQUEST_SOIL_HEALTH_TEST_DETAILS:
    "soilHealth/REQUEST_SOIL_HEALTH_TEST_DETAILS",
  REQUEST_SOIL_HEALTH_TEST_DETAILS_FINISHED:
    "soilHealth/REQUEST_SOIL_HEALTH_TEST_DETAILS_FINISHED",

  requestSoilHealthTestOrders(payload: any) {
    return createAction(this.REQUEST_SOIL_HEALTH_TEST_ORDERS, payload);
  },
  requestSoilHealthTestDetails(id: string) {
    return createAction(this.REQUEST_SOIL_HEALTH_TEST_DETAILS, id);
  },
};
export default SoilHealthActions;
