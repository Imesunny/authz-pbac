import "./style.scss";
export const SensorUnits: { [key: string]: string } = {
  Celcius: "°C",
  Percentage: "%",
};

export const dateWithTimeFormat = "DD-MM-YYYY HH:mm:ss";

export const getSensorUnit = (unit: string | null) => {
  if (!unit) return unit;
  return SensorUnits[unit] || unit;
};

export const getComponentStatusLabel = (value: string): JSX.Element => {
  return value === "1" ? (
    <span className="componentLabel onLabel">ON</span>
  ) : (
    <span className="componentLabel offLabel">OFF</span>
  );
};

export function hasIotDeviceVersion2(dataArray: any) {
  return dataArray.some((item: any) => item.iotDeviceVersion === "2");
}
