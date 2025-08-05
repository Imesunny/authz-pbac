export const SKUs = {
  standalone: "STAND_ALONE_1",
  dosingUnit: "DOSING_UNIT_1",
  router: "ROUTER_1",
  climateSensor: "CLIMATE_SENSOR_1",
  soilSensor: "SOIL_SENSOR_1",
};

export const SKUsvalue: { [k: string]: string } = {
  STAND_ALONE_1: "Standalone Box",
  DOSING_UNIT_1: "Dosing Machine",
  ROUTER_1: "Internet Box (Router)",
  CLIMATE_SENSOR_1: "Climate Sensor",
  SOIL_SENSOR_1: "Soil Sensor (NPK Sensor)",
};

export const NetworkDeviceStatus = {
  ONLINE: "ONLINE",
  OFFLINE: "OFFLINE",
};

export enum NetworkDeviceStatusType {
  ONLINE = "ONLINE",
  OFFLINE = "OFFLINE",
}

export const DeviceType = {
  STANDALONE_DEVICE: "CLIMATE_SOIL_NODE",
  DOSING_UNIT: "CONTROLLER_DOSING_UNIT",
  ROUTER: "ROUTER",
};
