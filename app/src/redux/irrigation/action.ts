import { createAction } from "@/utilities/actionUtility";
import { Sensor } from "@hello-pangea/dnd";

const IrrigationActions = {
  REQUEST_SENSORS: "irrigation/REQUEST_SENSORS",
  REQUEST_SENSORS_FINISHED: "irrigation/REQUEST_SENSORS_FINISHED",
  SET_SENSOR_LOCALLY: "irrigation/SET_SENSOR_LOCALLY",

  SET_DEVICE_WITH_SENSOR_LOCALLY: "irrigation/SET_DEVICE_WITH_SENSOR_LOCALLY",
  SET_ZONES_DETAILS_LOCALLY: "irrigation/SET_ZONES_DETAILS_LOCALLY",
  REQUEST_DEVICES_WITH_SENSORS: "irrigation/REQUEST_DEVICES_WITH_SENSORS",
  REQUEST_DEVICES_WITH_SENSORS_FINISHED:
    "irrigation/REQUEST_DEVICES_WITH_SENSORS_FINISHED",
  REQUEST_ZONES_DETAILS: "irrigation/REQUEST_ZONES_DETAILS",
  REQUEST_ZONES_DETAILS_FINISHED: "irrigation/REQUEST_ZONES_DETAILS_FINISHED",
  REQUEST_POLYHOUSES: "irrigation/REQUEST_POLYHOUSES",
  REQUEST_POLYHOUSES_FINISHED: "irrigation/REQUEST_POLYHOUSES_FINISHED",
  SET_POLYHOUSES_LOCALLY: "irrigation/SET_POLYHOUSES_LOCALLY",

  REQUEST_IRRIGATION: "irrigation/REQUEST_IRRIGATION",
  REQUEST_IRRIGATION_FINISHED: "irrigation/REQUEST_IRRIGATION_FINISHED",

  requestIrrigation(farmId: string) {
    return createAction(this.REQUEST_IRRIGATION, farmId);
  },

  requestSensors(zoneIds: string[]) {
    return createAction(this.REQUEST_SENSORS, zoneIds);
  },
  requestDevicesWithSensors(deviceIds: string[]) {
    return createAction(this.REQUEST_DEVICES_WITH_SENSORS, deviceIds);
  },
  requestZonesDetails(
    zones: { zoneId: string; polyhouseId: string; farmId: string }[]
  ) {
    return createAction(this.REQUEST_ZONES_DETAILS, zones);
  },
  requestPolyhouses() {
    return createAction(this.REQUEST_POLYHOUSES);
  },

  setSensorLocally(data: { [k: string]: Sensor[] }) {
    return createAction(this.SET_SENSOR_LOCALLY, data);
  },
  setDevicesWithSensorsLocally(data: { [k: string]: Sensor[] }) {
    return createAction(this.SET_DEVICE_WITH_SENSOR_LOCALLY, data);
  },
  setZonesDetailsLocally(data: any) {
    return createAction(this.SET_ZONES_DETAILS_LOCALLY, data);
  },
  setPolyhousesLocally(data: any) {
    return createAction(this.SET_POLYHOUSES_LOCALLY, data);
  },
};
export default IrrigationActions;
