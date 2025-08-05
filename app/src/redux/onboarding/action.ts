import { Device } from "@/pages/onboarding/types";
import { createAction } from "@/utilities/actionUtility";

const OnboardingActions = {
  REQUEST_DEVICES: "onboarding/REQUEST_DEVICES",
  REQUEST_DEVICES_FINISHED: "onboarding/REQUEST_DEVICES_FINISHED",
  REQUEST_DEVICE: "onboarding/REQUEST_DEVICE",
  REQUEST_DEVICE_FINISHED: "onboarding/REQUEST_DEVICE_FINISHED",
  VERIFY_QR: "onboarding/VERIFY_QR",
  VERIFY_QR_FINISHED: "onboarding/VERIFY_QR_FINISHED",
  SET_SELECTED_DEVICE: "onboarding/SET_SELECTED_DEVICE",
  SET_IS_VERIFY_QR: "onboarding/SET_IS_VERIFY_QR",
  VERIFICATION_DEVICE_CONNECTION: "onboarding/VERIFICATION_DEVICE_CONNECTION",
  VERIFICATION_DEVICE_CONNECTION_FINISHED:
    "onboarding/VERIFICATION_DEVICE_CONNECTION_FINISHED",
  REQUEST_UPDATE_DEVICE_DETAILS: "onboarding/REQUEST_UPDATE_DEVICE_DETAILS",
  REQUEST_UPDATE_DEVICE_DETAILS_FINISHED:
    "onboarding/REQUEST_UPDATE_DEVICE_DETAILS_FINISHED",
  REQUEST_ASSIGN_DEVICE_LOCATION: "onboarding/REQUEST_ASSIGN_DEVICE_LOCATION",
  REQUEST_ASSIGN_DEVICE_LOCATION_FINISHED:
    "onboarding/REQUEST_ASSIGN_DEVICE_LOCATION_FINISHED",

  UPDATE_GPIO_PIN: "onboarding/UPDATE_GPIO_PIN",
  UPDATE_GPIO_PIN_FINISHED: "onboarding/UPDATE_GPIO_PIN_FINISHED",

  UPDATE_GPIO: "onboarding/UPDATE_GPIO",
  UPDATE_GPIO_FINISHED: "onboarding/UPDATE_GPIO_FINISHED",

  requestDevices(bundleId: string | undefined) {
    return createAction(this.REQUEST_DEVICES, bundleId);
  },

  requestDevice(deviceId: string | undefined) {
    return createAction(this.REQUEST_DEVICE, deviceId);
  },

  verifyQR(payload: any) {
    return createAction(this.VERIFY_QR, payload);
  },
  setIsVerifyQR(isVerify: boolean) {
    return createAction(this.SET_IS_VERIFY_QR, isVerify);
  },
  setSelectedDevice(device: Device | null) {
    return createAction(this.SET_SELECTED_DEVICE, device);
  },

  verifyRouterConnection() {
    return createAction(this.VERIFICATION_DEVICE_CONNECTION);
  },

  updateDeviceDetails(
    payload: any,
    deviceId: string,
    onStepUpdate: (step: number) => void
  ) {
    return createAction(this.REQUEST_UPDATE_DEVICE_DETAILS, {
      values: payload,
      deviceId,
      onStepUpdate,
    });
  },

  assignDeviceLocation(
    payload: any,
    deviceId: string,
    action: string,
    onStepUpdate: (step: number) => void
  ) {
    return createAction(this.REQUEST_ASSIGN_DEVICE_LOCATION, {
      values: payload,
      deviceId,
      onStepUpdate,
      action,
    });
  },

  updateGpioPins(
    deviceId: string,
    pins: { [k: string]: object },
    onStepUpdate?: (step: number) => void
  ) {
    return createAction(this.UPDATE_GPIO_PIN, { deviceId, pins, onStepUpdate });
  },

  updateGpio(
    values: object,
    controlId: string,
    onStepUpdate?: (data: any) => void
  ) {
    return createAction(this.UPDATE_GPIO, { values, controlId, onStepUpdate });
  },
};
export default OnboardingActions;
