import BaseReducer from "@/utilities/baseReducer";
import SoilHealthActions from "./actions";

export const initialState = {
  soilHealthTestOrders: [],
  soilHealthTestDetails: null,
};

export default BaseReducer(
  initialState,
  {
    [SoilHealthActions.REQUEST_SOIL_HEALTH_TEST_ORDERS_FINISHED](
      state,
      action
    ) {
      return {
        ...state,
        soilHealthTestOrders: Array.isArray(action.payload)
          ? action.payload
          : [],
      };
    },
    [SoilHealthActions.REQUEST_SOIL_HEALTH_TEST_DETAILS_FINISHED](
      state,
      action
    ) {
      return {
        ...state,
        soilHealthTestDetails: action.payload,
      };
    },
  },
  false
);
