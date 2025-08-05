import BaseReducer from "@/utilities/baseReducer";
import IrrigationActions from "./action";

const initialState = {
  sensors: null,
  devicesWithSensors: null,
  zonesDetails: {},
  polyhouses: {},

  irrigationPrediction: null,
};

export default BaseReducer(initialState, {
  [IrrigationActions.SET_SENSOR_LOCALLY](state, action) {
    return {
      ...state,
      sensors: action.payload,
    };
  },
  [IrrigationActions.SET_DEVICE_WITH_SENSOR_LOCALLY](state, action) {
    return {
      ...state,
      devicesWithSensors: action.payload,
    };
  },
  [IrrigationActions.SET_ZONES_DETAILS_LOCALLY](state, action) {
    return {
      ...state,
      zonesDetails: action.payload,
    };
  },
  [IrrigationActions.SET_POLYHOUSES_LOCALLY](state, action) {
    return {
      ...state,
      polyhouses: action.payload,
    };
  },

  [IrrigationActions.REQUEST_IRRIGATION_FINISHED](state, action) {
    return {
      ...state,
      irrigationPrediction: action.payload,
    };
  },
});
