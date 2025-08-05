import { RootState } from "../store";

class SoilHealthSelectors {
  public static SelectSoilHealthTestOrders(state: RootState) {
    const soilHealthTestOrders = state?.soilHealth?.soilHealthTestOrders;

    if (!Array.isArray(soilHealthTestOrders)) {
      return [];
    }

    return soilHealthTestOrders.map((order, index) => {
      return {
        ...order,
        key: index,
      };
    });
  }
  public static SelectSoilHealthTestDetails(state: RootState) {
    return state?.soilHealth?.soilHealthTestDetails;
  }
}

export default SoilHealthSelectors;
