import BaseReducer from "@/utilities/baseReducer";
import OnboardingActions from "./action";

const initialState = {
  devices: null,
  selectedDevice: null,
  isQRVerify: false,
};

export default BaseReducer(initialState, {
  [OnboardingActions.REQUEST_DEVICES_FINISHED](state, action) {
    return {
      ...state,
      devices: action.payload,
    };
  },

  [OnboardingActions.SET_SELECTED_DEVICE](state, action) {
    return {
      ...state,
      selectedDevice: action.payload,
    };
  },

  [OnboardingActions.UPDATE_GPIO_PIN_FINISHED](state, action) {
    return {
      ...state,
      selectedDevice: { ...state.selectedDevice, settings: action.payload },
    };
  },

  [OnboardingActions.SET_IS_VERIFY_QR](state, action) {
    return {
      ...state,
      isQRVerify: action.payload,
    };
  },
});
