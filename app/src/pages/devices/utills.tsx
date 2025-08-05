export const DeviceType = {
  DOSING_TYPE: "CONTROLLER_DOSING_UNIT",
  STANDALONE_TYPE: "CLIMATE_SOIL_NODE",
  WEATHER_STATION: "WEATHER_STATION",
  EXTERNAL_DOSING_UNIT: "EXTERNAL_DOSING_UNIT",
  CAMERA_UNIT: "CAMERA_UNIT",
  WATER_FLOW_METER: "WATER_FLOW_METER",
  WATER_PRESSURE_SENSOR: "WATER_PRESSURE_SENSOR",
};
export const generateSecondOptions = (max: number) => {
  return Array.from({ length: max }, (_, i) => ({
    value: i + 1,
    label: (i + 1).toString(),
  }));
};
