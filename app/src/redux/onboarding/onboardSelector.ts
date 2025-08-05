import { RootState } from "../store";

export default class OnboardingSelector {
  static SelectDevices = (state: RootState) => state?.onboarding?.devices;

  static SelectSelectedDevice = (state: RootState) =>
    state?.onboarding?.selectedDevice;

  static SelectIsQrVerify = (state: RootState) => state?.onboarding?.isQRVerify;
}
