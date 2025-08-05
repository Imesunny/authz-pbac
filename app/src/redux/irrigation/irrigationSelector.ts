import { RootState } from "../store";

export default class IrrigationSelector {
  static SelectSensors = (state: RootState) => state?.irrigation?.sensors;
  static SelectDevicesWithSensors = (state: RootState) =>
    state?.irrigation?.devicesWithSensors;
  static SelectZonesDetails = (state: RootState) =>
    state?.irrigation?.zonesDetails;
  static SelectPolyhouses = (state: RootState) => state?.irrigation?.polyhouses;

  static SelectIrrigationPrediction = (state: RootState) =>
    state?.irrigation?.irrigationPrediction;
}
