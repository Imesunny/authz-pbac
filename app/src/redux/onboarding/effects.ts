import api from "@/utilities/api";
import {
  getToModel,
  patchToModel,
  putToModel,
} from "@/utilities/effectUtility";
import BundleModal from "./models/bundleModel";
import DeviceModel from "./models/deviceModel";
import DeviceConfigModal from "./models/deviceConfig";
import ControlModal from "./models/controlModel";

export default class OnboardingEffects {
  static getDevices(bundleId: string) {
    return getToModel(
      BundleModal,
      api.DEVICES_BY_BUNDLE.replace(":bundleId", bundleId)
    );
  }

  static getDevice(deviceId: string) {
    return getToModel(DeviceModel, api.DEVICE.replace(":deviceId", deviceId));
  }

  static updateDeviceConfig(
    deviceId: string,
    payload: { [k: string]: object }
  ) {
    return patchToModel(
      DeviceConfigModal,
      api.DEVICE_CONFIG.replace(":deviceId", deviceId),
      payload
    );
  }

  static updateGpioPin(controlId: string, payload: object) {
    return patchToModel(
      ControlModal,
      api.CONTROL_ID.replace(":controlId", controlId),
      payload
    );
  }

  static verifyQR(payload: any) {
    return getToModel(
      DeviceModel,
      api.VERIFY_QR.replace(":bundleId", payload.bundleId).replace(
        ":hash",
        payload.hash
      )
    );
  }
  static deviceDetailsUpdate(payload: any, deviceId: string) {
    return patchToModel(
      DeviceModel,
      api.DEVICE_ID.replace(":deviceId", deviceId),
      payload
    );
  }

  static assignDeviceLocation(payload: any, deviceId: string, action: string) {
    return putToModel(
      DeviceModel,
      `${api.DEVICE_ID.replace(":deviceId", deviceId)}?action=${action}`,
      payload
    );
  }
}
