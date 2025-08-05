import api from "@/utilities/api";
import { getToModel } from "@/utilities/effectUtility";
import SensorModel from "../polyhouse/models/sensorModel";
import DeviceModel from "../onboarding/models/deviceModel";
import PolyhouseModel, { ZoneModel } from "../polyhouse/models/polyhouseModel";
import FarmSelectors from "../farm/farmSelectors";
import { store } from "../store";
import IrrigationPredictionModel from "./models/irrigationPredictionModel";

export default class IrrigationEffects {
  static getSensors(zoneId: string) {
    return getToModel(
      SensorModel,
      api.ZONE_SENSOR_DATA.replace(":zoneId", zoneId)
    );
  }
  static getDeviceWithSensors(deviceId: string) {
    return getToModel(DeviceModel, api.DEVICE.replace(":deviceId", deviceId));
  }
  static getPolyhouses() {
    return getToModel(
      PolyhouseModel,
      api.POLYHOUSES.replace(
        ":farmId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      )
    );
  }
  static getZoneDetails(polyhouseId: string, zoneId: string, farmId: string) {
    return getToModel(
      ZoneModel,
      api.ZONE.replace(":polyhouseId", polyhouseId)
        .replace(":zoneId", zoneId)
        .replace(":farmId", farmId)
    );
  }

  static getIrrigationPrediction(farmId: string) {
    return getToModel(
      IrrigationPredictionModel,
      api.IRRIGATION_PREDICTION.replace(":farmId", farmId)
    );
  }
}
