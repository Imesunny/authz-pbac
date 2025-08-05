import { useAppSelector } from "@/hooks/redux";
import { WeatherData } from "@/pages/dashboard/weatherStation";
import DashboardActions from "@/redux/dashboard/action";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import DeviceActions from "@/redux/device/action";
import DeviceSelectors from "@/redux/device/deviceSelectors";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import IrrigationActions from "@/redux/irrigation/action";
import IrrigationSelector from "@/redux/irrigation/irrigationSelector";
import PolyhouseActions from "@/redux/polyhouse/action";
import { makeRequestingSelector } from "@/redux/requesting/requestingSelector";
import { getWindDirection } from "@/utilities/nameUtils";
import { Popover, Tooltip } from "antd";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import FullAlertError from "../common/error/FullAlertError";
import PageLoading from "../common/loading/PageLoading";
import AnimatedPipe from "./AnimatedPipe";
import HorizontalWheelValve from "./HorizontalWheelValve";
import Label from "./Label";
import ShortPipe from "./ShortPipe";
import SvgToggleSwitch from "./SvgToggleSwitch";
import ValveControl from "./ValveControl";

const selectError = makeSelectErrorModel();
const selectLoading = makeRequestingSelector();
const deviceId = "67f2f99e854b6df4713f4179";

const roundToTwoDecimals = (num: number) => {
  return Math.round(num * 100) / 100;
};

export const transformArrayToObject = (
  array: any[],
  key: string = "parameterId"
) => {
  return array?.reduce((acc, item) => {
    acc[item[key]] = item;
    return acc;
  }, {} as Record<string, any>);
};

const renderWeatherValue = (parameterId: string, data: Record<string, any>) => {
  const parameter = data[parameterId];
  if (!parameter) return null;

  const value =
    typeof +parameter.currentValue === "number"
      ? roundToTwoDecimals(parameter.currentValue)
      : parameter.currentValue;

  return (
    <>
      {value} {parameter.unit}
    </>
  );
};

const ScadaDesign = () => {
  const dispatch = useDispatch();

  const [weatherData, setWeatherData] = useState<any>({});
  const [sensorData, setSensorData] = useState<
    Record<string, Record<string, any>>
  >({});

  const [gpios, setGpios] = useState({
    gpio6: { isActive: false, label: "SV2", controlId: "", id: "gpio6" },
    gpio7: { isActive: false, label: "SV1", controlId: "", id: "gpi07" },
    gpio8: { isActive: false, label: "SV3", controlId: "", id: "gpio8" },
    gpio22: { isActive: false, label: "SV3", controlId: "", id: "gpio22" },
    gpio9: { isActive: false, label: "SV4", controlId: "", id: "gpio9" },
    gpio10: { isActive: false, label: "SV5", controlId: "", id: "gpio10" },
    gpio11: { isActive: false, label: "SV6", controlId: "", id: "gpio11" },
    gpio12: { isActive: false, label: "SV7", controlId: "", id: "gpio12" },
    gpio15: {
      isActive: false,
      label: "Motor Pump",
      controlId: "",
      id: "gpio15",
    },
  });

  const deviceConfig = useAppSelector(DeviceSelectors.SelectDeviceConfig);
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const sensors = useAppSelector(IrrigationSelector.SelectSensors);

  const motorPumpLoading = useAppSelector((state) =>
    selectLoading(state, [PolyhouseActions.UPDATE_CONTROL_VALUE], "gpio15")
  );

  const error = useAppSelector((state) =>
    selectError(state, PolyhouseActions.UPDATE_CONTROL_VALUE_FINISHED)
  );
  const loading = useAppSelector((state) =>
    selectLoading(state, [
      DashboardActions.REQUEST_WEATHER_STATION_DATA,
      IrrigationActions.REQUEST_SENSORS,
    ])
  );

  const weatherStation: WeatherData[] = useAppSelector(
    DashboardSelectors.SelectWeatherStation
  );

  const handleOpenCloseValve = (gpio: string) => {
    const gpioData = gpios[gpio as keyof typeof gpios];

    dispatch(
      PolyhouseActions.updateControl(
        {
          control: {
            active: !gpios[gpio as keyof typeof gpios].isActive,
            gpio: gpio,
            deviceId,
          },
        },
        gpioData.controlId,
        (result: any) => {
          setGpios((prev) => ({
            ...prev,
            [gpio]: {
              ...prev[gpio as keyof typeof prev],
              isActive: result.active,
            },
          }));
        }
      )
    );
  };

  useEffect(() => {
    dispatch(DeviceActions.requestDeviceConfig(deviceId));
  }, []);

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(DashboardActions.requestWeatherStation(selectedFarmId));
    }
  }, [selectedFarmId]);

  useEffect(() => {
    dispatch(DeviceActions.setDevice({ id: deviceId }));
  }, []);

  useEffect(() => {
    if (deviceConfig?.gpios) {
      Object.keys(deviceConfig?.gpios).map((key) => {
        if (gpios[key as keyof typeof gpios]) {
          setGpios((prev) => ({
            ...prev,
            [key]: {
              ...prev[key as keyof typeof prev],
              isActive: deviceConfig?.gpios[key]?.control?.active,
              controlId: deviceConfig?.gpios[key]?.control?.controlId,
            },
          }));
        }
      });
    }
  }, [deviceConfig]);

  useEffect(() => {
    if (
      weatherStation &&
      Array.isArray(weatherStation) &&
      weatherStation.length > 0
    ) {
      const weather = weatherStation.find(
        (item: any) => item.sensorComponent === "WEATHER_STATION"
      );

      if (weather) {
        const parametersObject = transformArrayToObject(weather?.parameters);
        setWeatherData(parametersObject);
      }
    }
  }, [weatherStation]);

  useEffect(() => {
    if (sensors) {
      const formatedSensors: any = {};

      // Handle sensors as an object
      Object.keys(sensors).forEach((sensorId: any) => {
        // Initialize zone if it doesn't exist
        if (!formatedSensors[sensorId]) {
          formatedSensors[sensorId] = {};
        }

        sensors[sensorId].forEach((sensor: any) => {
          // Process sensor parameters
          if (sensor.parameters) {
            const parametersObject = transformArrayToObject(sensor.parameters);
            formatedSensors[sensorId] = {
              ...formatedSensors[sensorId],
              ...parametersObject,
            };
          }
        });
      });

      setSensorData(formatedSensors);
    }
  }, [sensors]);

  useEffect(() => {
    dispatch(
      IrrigationActions.requestSensors([
        "zn8287e80a",
        "zn9abf5b1b",
        "zn6b313f8c",
      ])
    );
  }, []);

  if (loading) {
    return <PageLoading style={{ height: "60vh" }} />;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "auto",
        backgroundColor: "rgba(0, 0, 0, 0.05)",
        borderRadius: "10px",
        overflow: "auto",
      }}
    >
      <FullAlertError error={error} />
      <div
        style={{
          padding: "20px",
          width: "100%",
          height: "100%",
          position: "relative",
        }}
      >
        <svg
          viewBox="0 0 1400 880"
          preserveAspectRatio="xMinYMin meet"
          style={{
            width: "100%",
            minWidth: "1600px",
            height: "auto",
            display: "block",
          }}
        >
          <image
            href="/scada/farm.png" // Replace with your farm image path
            x="0"
            y="0"
            width="805"
            height="550"
            preserveAspectRatio="xMidYMid slice"
          />

          <g transform="translate(0, 0)">
            <Tooltip title="Temperature" placement="bottom">
              <g>
                {/* Temperature Sensor */}
                <rect x="17" y="5" width="8" height="20" fill="#ddd" rx="4" />
                <rect
                  x="19"
                  y="15"
                  width="4"
                  height="8"
                  fill="#f44336"
                  rx="2"
                />

                {/* Temperature Label */}
                <text
                  x="50"
                  y="20"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#ffff"
                  textAnchor="middle"
                >
                  {renderWeatherValue("PMTEMP1A2B3C", weatherData)}
                </text>
              </g>
            </Tooltip>

            <Tooltip title="Air Humidity" placement="bottom">
              <g transform="translate(90, 15)">
                <path
                  d="M0,-10 C0,-10 8,0 8,5 C8,11 4,15 0,15 C-4,15 -8,11 -8,5 C-8,0 0,-10 0,-10"
                  fill="#4FC3F7"
                  opacity="0.8"
                >
                  <animate
                    attributeName="opacity"
                    values="0.8;1;0.8"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </path>

                <path
                  d="M-4,7 Q-2,5 0,7 T4,7"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1"
                >
                  <animate
                    attributeName="d"
                    values="M-4,7 Q-2,5 0,7 T4,7;M-4,7 Q-2,9 0,7 T4,7;M-4,7 Q-2,5 0,7 T4,7"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </path>

                <text
                  x="35"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  {renderWeatherValue("PMHUMI4D5E6F", weatherData)}
                </text>
              </g>
            </Tooltip>

            <Tooltip title="Wind Speed" placement="bottom">
              <g transform="translate(170, 15)">
                <circle
                  cx="0"
                  cy="0"
                  r="10"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1"
                  opacity="0.3"
                />

                <g>
                  <path
                    d="M0,0 C2,-6 5,-8 0,-9 C-2,-8 -2,-6 0,0"
                    fill="#fff"
                    opacity="0.9"
                  >
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="0 0 0"
                      to="360 0 0"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <path
                    d="M0,0 C2,-6 5,-8 0,-9 C-2,-8 -2,-6 0,0"
                    fill="#fff"
                    opacity="0.9"
                    transform="rotate(120 0 0)"
                  >
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="120 0 0"
                      to="480 0 0"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <path
                    d="M0,0 C2,-6 5,-8 0,-9 C-2,-8 -2,-6 0,0"
                    fill="#fff"
                    opacity="0.9"
                    transform="rotate(240 0 0)"
                  >
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from="240 0 0"
                      to="600 0 0"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                  </path>
                </g>

                <circle cx="0" cy="0" r="1.5" fill="#fff" />

                <text
                  x="45"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#ffff"
                  textAnchor="middle"
                >
                  {renderWeatherValue("PMWSPD7G8H9I", weatherData)}
                </text>
              </g>
            </Tooltip>

            <Tooltip title="Wind Direction" placement="bottom">
              <g transform="translate(270, 15)">
                <circle
                  cx="0"
                  cy="0"
                  r="10"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1"
                />

                <text x="0" y="-7" fontSize="6" fill="#fff" textAnchor="middle">
                  N
                </text>
                <text x="7" y="0" fontSize="6" fill="#fff" textAnchor="start">
                  E
                </text>
                <text x="0" y="8" fontSize="6" fill="#fff" textAnchor="middle">
                  S
                </text>
                <text x="-7" y="0" fontSize="6" fill="#fff" textAnchor="end">
                  W
                </text>

                <path
                  d="M0,-6 L2,-2 L0,6 L-2,-2 Z"
                  fill="#fff"
                  transform="rotate(45)"
                >
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from="0"
                    to="360"
                    dur="10s"
                    repeatCount="indefinite"
                  />
                </path>

                <text
                  x="40"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  {renderWeatherValue("PMWDIR1J2K3L", weatherData)}
                  {getWindDirection(weatherData?.PMWDIR1J2K3L?.currentValue)}
                </text>
              </g>
            </Tooltip>

            {/* <Tooltip title="Rainfall Intensity" placement="bottom">
              <g transform="translate(355, 15)">
                <path d="M-5,-10 Q-5,-12 -4,-13 T-3,-10 T-5,-10" fill="#fff">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,-10; 0,20"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="1;0"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                </path>

                <path d="M0,-8 Q0,-10 1,-11 T2,-8 T0,-8" fill="#fff">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,-10; 0,20"
                    dur="1s"
                    begin="0.3s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="1;0"
                    dur="1s"
                    begin="0.3s"
                    repeatCount="indefinite"
                  />
                </path>

                <path d="M5,-12 Q5,-14 6,-15 T7,-12 T5,-12" fill="#fff">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="0,-10; 0,20"
                    dur="1s"
                    begin="0.6s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="1;0"
                    dur="1s"
                    begin="0.6s"
                    repeatCount="indefinite"
                  />
                </path>

                <text
                  x="35"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  {renderWeatherValue("PMRAIN4M5N6O", weatherData)}
                </text>
              </g>
            </Tooltip> */}

            <Tooltip title="Light Intensity" placement="bottom">
              <g transform="translate(360, 15)">
                <circle cx="0" cy="0" r="8" fill="#FFD700" />
                <g>
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                    <line
                      x1="0"
                      y1="0"
                      x2="12"
                      y2="0"
                      stroke="#FFD700"
                      strokeWidth="2"
                      transform={`rotate(${angle})`}
                    >
                      <animate
                        attributeName="opacity"
                        values="0.3;1;0.3"
                        dur="3s"
                        repeatCount="indefinite"
                      />
                    </line>
                  ))}
                </g>
                <text
                  x="45"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  {renderWeatherValue("PMLITE7P8Q9R", weatherData)}
                </text>
              </g>
            </Tooltip>

            <Popover
              title="Weather Station"
              content={
                <div>
                  <p>
                    Rainfall Intensity:{" "}
                    <strong>
                      {renderWeatherValue("PMRAIN4M5N6O", weatherData)}
                    </strong>
                  </p>
                  <p>
                    UV Index:{" "}
                    <strong>
                      {renderWeatherValue("PMUVIN1S2T3U", weatherData)}
                    </strong>
                  </p>
                  <p>
                    Pressure:{" "}
                    <strong>
                      {renderWeatherValue("PMPRES4V5W6X", weatherData)}
                    </strong>
                  </p>
                  <p>
                    Peak Wind Gust:{" "}
                    <strong>
                      {renderWeatherValue("PMGUST1B2C3D", weatherData)}
                    </strong>
                  </p>
                  <p>
                    Cumulative Rainfall:{" "}
                    <strong>
                      {renderWeatherValue("PMCRAI4E5F6G", weatherData)}
                    </strong>
                  </p>
                  <p>
                    Battery Level:{" "}
                    <strong>
                      {renderWeatherValue("PMBATT7Y8Z9A", weatherData)}
                    </strong>
                  </p>
                </div>
              }
            >
              <g transform="translate(470, 15)">
                <rect
                  x="-15"
                  y="-10"
                  width="65"
                  height="20"
                  rx="10"
                  fill="#8D6E63"
                  opacity="0.8"
                >
                  <animate
                    attributeName="opacity"
                    values="0.8;1;0.8"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </rect>
                <text
                  x="17"
                  y="2"
                  fontSize="8"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  Weather +5
                </text>
              </g>
            </Popover>
            {/* <Tooltip title="UV Index" placement="bottom">
           
              <g transform="translate(385, 15)">
                <rect
                  x="-12"
                  y="-6"
                  width="24"
                  height="12"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1"
                />
                <rect x="-10" y="-4" width="20" height="8" fill="#FF4500">
                  <animate
                    attributeName="fill"
                    values="#FF4500;#FF8C00;#FF4500"
                    dur="3s"
                    repeatCount="indefinite"
                  />
                </rect>
                <text
                  x="35"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  UV 8
                </text>
              </g>
            </Tooltip> */}

            {/* <Tooltip title="Pressure" placement="bottom">
              <g transform="translate(520, 15)">
               
                <circle
                  cx="0"
                  cy="0"
                  r="10"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1"
                />

                {[-45, -22.5, 0, 22.5, 45].map((angle) => (
                  <line
                    x1="0"
                    y1="-7"
                    x2="0"
                    y2="-9"
                    stroke="#fff"
                    strokeWidth="1"
                    transform={`rotate(${angle})`}
                  />
                ))}

                <path
                  d="M0,2 L0,-7"
                  stroke="#FF4444"
                  strokeWidth="1.5"
                  transform="rotate(-20)"
                >
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    values="-20;20;-20"
                    dur="4s"
                    repeatCount="indefinite"
                  />
                </path>

                <circle cx="0" cy="0" r="1.5" fill="#fff" />

                <text
                  x="30"
                  y="5"
                  fontSize="12"
                  fontWeight="bold"
                  fill="#fff"
                  textAnchor="middle"
                >
                  1013
                </text>
              </g>
            </Tooltip> */}

            {/* <Popover
              title="Camera 1"
              content={
                <VideoJS
                  options={{
                    autoplay: true,
                    controls: true,
                    loop: true,
                    responsive: true,
                    fluid: false, // Set fluid to false when using fixed height
                    sources: [{ src: "/videos/sample.mp4", type: "video/mp4" }],
                  }}
                  height={300} // You can pass number or string like '300px'
                  onReady={() => {}}
                />
              }
            >
              <g transform="translate(590, 17)">
               Camera Body
                <rect
                  x="-12"
                  y="-10"
                  width="24"
                  height="18"
                  rx="2"
                  fill="#607D8B"
                  opacity="0.9"
                >
                  <animate
                    attributeName="opacity"
                    values="0.9;1;0.9"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </rect>

                <circle
                  cx="0"
                  cy="-1"
                  r="6"
                  fill="#455A64"
                  stroke="#78909C"
                  strokeWidth="1"
                />
                <circle cx="0" cy="-1" r="4" fill="#263238" />

                <rect x="6" y="-8" width="3" height="3" rx="1" fill="#FFD54F">
                  <animate
                    attributeName="fill"
                    values="#FFD54F;#FFF176;#FFD54F"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                </rect>
              </g>
            </Popover>  */}
          </g>

          <g>
            <rect
              x="20"
              y="30"
              width="655"
              height="190"
              fill="rgba(33, 150, 243, 0.3)"
              stroke="#2196F3"
              strokeWidth="3"
              opacity="0.8"
            />
            <rect
              x="20"
              y="230"
              width="655"
              height="150"
              fill="rgba(33, 150, 243, 0.3)"
              stroke="#2196F3"
              strokeWidth="3"
              opacity="0.8"
            />
            <rect
              x="20"
              y="390"
              width="715"
              height="150"
              stroke="#2196F3"
              strokeWidth="3"
              opacity="0.8"
              fill="rgba(33, 150, 243, 0.3)"
            />
            <rect
              x="420"
              y="435"
              width="250"
              height="95"
              fill="rgba(32, 213, 104, 0.5)"
              opacity="0.8"
            />
            <rect
              x="30"
              y="435"
              width="235"
              height="95"
              fill="rgba(32, 213, 104, 0.5)"
              opacity="0.8"
            />
            <rect
              x="30"
              y="270"
              width="235"
              height="95"
              fill="rgba(32, 213, 104, 0.5)"
              opacity="0.8"
            />
            <rect
              x="400"
              y="285"
              width="210"
              height="90"
              fill="rgba(32, 213, 104, 0.5)"
              opacity="0.8"
            />
            <rect
              x="327"
              y="85"
              width="210"
              height="128"
              fill="rgba(32, 213, 104, 0.5)"
              opacity="0.8"
            />
            <rect
              x="27"
              y="85"
              width="178"
              height="128"
              fill="rgba(32, 213, 104, 0.5)"
              opacity="0.8"
            />
          </g>

          <Label x={332} y={415} label="SV2" textY={28} />
          <Label x={738} y={420} label="SV1" textY={28} />
          <Label x={675} y={275} label="SV4" textY={28} />
          <Label x={335} y={270} label="SV5" textY={28} />
          <Label x={270} y={60} label="SV7" textY={28} />
          <Label x={780} y={64} label="SV3" textY={28} />
          <Label x={605} y={64} label="SV6" textY={28} />

          <Label
            width={45}
            borderRadius={4}
            x={1075}
            y={25}
            label="Tank A"
            textY={28}
          />
          <Label
            width={45}
            borderRadius={4}
            x={1082}
            y={82}
            label="Tank B"
            textY={28}
          />
          <Label
            width={45}
            borderRadius={4}
            x={1092}
            y={162}
            label="Tank C"
            textY={28}
          />
          <Label
            width={45}
            borderRadius={4}
            x={1105}
            y={255}
            label="Tank D"
            textY={28}
            centerX={false}
          />

          <Label
            x={380}
            y={80}
            label="Zone 1"
            textY={23}
            height={20}
            width={55}
            fill="#6A1B9A"
            centerX={false}
            textColor="white"
          />

          <Label
            x={80}
            y={80}
            label="Zone 2"
            textY={23}
            height={20}
            width={55}
            centerX={false}
            fill="#6A1B9A"
            textColor="white"
          />
          <Label
            x={83}
            y={265}
            label="Zone 2"
            centerX={false}
            textY={23}
            height={20}
            width={55}
            fill="#6A1B9A"
            textColor="white"
          />
          <Label
            x={452}
            y={280}
            label="Zone 1"
            textY={23}
            height={20}
            width={55}
            fill="#6A1B9A"
            centerX={false}
            textColor="white"
          />

          <Label
            x={472}
            y={432}
            label="Zone 1"
            textY={23}
            height={20}
            width={55}
            centerX={false}
            fill="#6A1B9A"
            textColor="white"
          />

          <Label
            x={82}
            y={432}
            label="Zone 2"
            centerX={false}
            textY={23}
            height={20}
            width={55}
            fill="#6A1B9A"
            textColor="white"
          />

          <Label
            x={75}
            y={390}
            label="2.5 acre demo plot"
            width={115}
            height={25}
            fill="#e74c3c"
            textColor="white"
            fontSize={11}
            opacity={0.9}
            centerX={false}
            textY={26}
          />
          <Label
            x={75}
            y={228}
            label="2.5 acre solar plot"
            width={115}
            height={25}
            fill="#e74c3c"
            textColor="white"
            fontSize={11}
            centerX={false}
            opacity={0.9}
            textY={27}
          />
          <Label
            x={75}
            y={28}
            label="1.5 acre plot Research and Development"
            width={233}
            height={25}
            fill="#e74c3c"
            textColor="white"
            centerX={false}
            fontSize={11}
            textY={25}
            opacity={0.9}
          />
          <image
            href="/scada/ibc-tank.png"
            x="968"
            y="87"
            width="55"
            height="55"
          />
          <image
            href="/scada/ibc-tank.png"
            x="980"
            y="168"
            width="55"
            height="55"
          />

          <image
            href="/scada/ibc-tank.png"
            x="995"
            y="255"
            width="55"
            height="55"
          />

          <image
            href="/scada/ibc-tank.png"
            x="955"
            y="30"
            width="55"
            height="55"
          />

          {/* <SvgToggleSwitch
          x={920}
          y={20}
          isOn={isMainValveOpen}
          onToggle={() => setIsMainValveOpen(!isMainValveOpen)}
          label="Power"
        /> */}

          {/* <image
            href="/scada/left-top-elbow-pipe.svg"
            x="923"
            y="274"
            width="45"
            height="25"
          /> */}

          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="970"
            y="282"
            width="30"
            height="25"
          />
          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="955"
            y="192"
            width="30"
            height="25"
          />
          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="940"
            y="102"
            width="30"
            height="25"
          />
          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="926"
            y="57"
            width="30"
            height="25"
          />

          <ShortPipe
            x={952}
            y={83}
            width={22}
            height={22}
            isFlowing
            direction="right"
            rotation={90}
          />
          <ShortPipe
            x={952}
            y={105}
            width={22}
            height={22}
            isFlowing
            direction="right"
            rotation={90}
          />
          <AnimatedPipe
            x={976}
            y={127}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />
          <AnimatedPipe
            x={976}
            y={307}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />
          <AnimatedPipe
            x={976}
            y={217}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />
          <AnimatedPipe
            x={990}
            y={307}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />
          <AnimatedPipe
            x={990}
            y={127}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />
          <AnimatedPipe
            x={990}
            y={217}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />
          <AnimatedPipe
            x={1005}
            y={307}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />

          <AnimatedPipe
            x={1005}
            y={217}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />

          <AnimatedPipe
            x={1020}
            y={307}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />

          {/* <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="880"
            y="90"
            width="30"
            height="25"
          />
          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="865"
            y="71"
            width="30"
            height="25"
          /> */}

          {/* <AnimatedPipe
            x={930}
            y={205}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />
          <AnimatedPipe
            x={930}
            y={115}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          /> */}
          {/* <ShortPipe
            x={891.5}
            y={88}
            width={23}
            height={38}
            isFlowing
            direction="right"
            rotation={90}
          /> */}
          {/* <AnimatedPipe
            x={915}
            y={209}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          />
          <AnimatedPipe
            x={915}
            y={119}
            width={70}
            height={90}
            isFlowing
            direction="right"
            rotation={90}
          /> */}

          <image
            href="/scada/fertigation.png"
            x="925"
            y="386"
            width="110"
            height="110"
            preserveAspectRatio="xMidYMid slice"
          />

          <ShortPipe
            x={867}
            y={558}
            width={72}
            height={62}
            isFlowing={gpios.gpio15.isActive}
            direction="right"
          />

          <image
            href="/scada/right-flow-meter.svg"
            x="798"
            y="315"
            width="147"
            height="122"
          />
          <image
            href="/scada/vertical-inline-flow-meter.svg"
            x="767.5"
            y="437"
            width="147"
            height="122"
          />
          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="930"
            y="558"
            width="72"
            height="62"
          />

          <ShortPipe
            x={877}
            y={620}
            width={72}
            height={62}
            isFlowing={gpios.gpio15.isActive}
            direction="left"
            rotation={90}
          />

          <image
            href="/scada/right-tee-pipe.svg"
            x="805"
            y="558"
            width="72"
            height="62"
          />

          <image
            href="/scada/long-top-filter.svg"
            x="1054"
            y="331"
            width="190"
            height="120"
            transform="rotate(90, 860, 413)"
          />

          {/* <image
            href="/scada/left-top-elbow-pipe.svg"
            x="870"
            y="445"
            width="75"
            height="65"
          /> */}
          <ShortPipe
            x={1002}
            y={496}
            width={72}
            height={62}
            isFlowing={gpios.gpio15.isActive}
            direction="left"
            rotation={90}
          />
          <ShortPipe
            x={879}
            y={722}
            width={75}
            height={65}
            isFlowing={gpios.gpio15.isActive}
            direction="left"
            rotation={90}
          />

          {/* <ShortPipe
            x={879}
            y={677}
            width={75}
            height={65}
            isFlowing={gpios.gpio15.isActive}
            direction="left"
            rotation={90}
          /> */}

          <image
            href="/scada/small-left-motor-pump.svg"
            x="750"
            y="780"
            width="110"
            height="90"
          />

          {/* <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="787"
            y="553"
            width="40"
            height="35"
          /> */}

          <AnimatedPipe
            x={861}
            y={789}
            width={170}
            height={110}
            isFlowing={gpios.gpio7.isActive}
            direction="left"
          />

          <SvgToggleSwitch
            x={660}
            y={820}
            isOn={gpios.gpio15.isActive}
            onToggle={() => handleOpenCloseValve("gpio15")}
            label={!gpios.gpio15.isActive ? "Start" : "Stop"}
            loading={motorPumpLoading}
          />

          <defs>
            <pattern
              id="waterPattern"
              x="0"
              y="0"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 20 Q10 40, 20 20 T40 20"
                fill="none"
                stroke="rgba(255, 255, 255, 0.3)"
                strokeWidth="3"
              >
                <animate
                  attributeName="d"
                  dur="3s"
                  repeatCount="indefinite"
                  values="M0 20 Q10 40, 20 20 T40 20;
                        M0 30 Q10 10, 20 30 T40 30;
                        M0 20 Q10 40, 20 20 T40 20"
                />
              </path>
            </pattern>
          </defs>

          <g transform="translate(990, 750)">
            {/* Square Reservoir outline */}
            <rect
              x="0"
              y="-40"
              width="400"
              height="150"
              fill="#2196F3"
              opacity="0.8"
              rx="5"
            />
            {/* Animated water pattern */}
            <rect
              x="0"
              y="-40"
              width="400"
              height="150"
              fill="url(#waterPattern)"
              rx="5"
            />
            {/* Label */}
            <text
              x="190"
              y="50"
              textAnchor="middle"
              fill="white"
              fontSize="18"
              fontWeight="bold"
            >
              Reservoir
            </text>
          </g>
          {/* <HorizontalWheelValve
            x={904}
            y={130}
            width={124}
            height={84}
            isOpen={isMainValveOpen}
            rotation={90}
            onClick={handleOpenCloseMainValve}
          /> */}

          {/* <ShortPipe
            x={879}
            y={130}
            width={75}
            height={65}
            isFlowing={isMainValveOpen}
            direction="left"
            rotation={90}
          /> */}
          {/* <ShortPipe
            x={879}
            y={65}
            width={75}
            height={65}
            isFlowing={isMainValveOpen}
            direction="left"
            rotation={90}
          /> */}

          <AnimatedPipe
            x={876}
            y={65}
            width={70}
            height={250}
            isFlowing={gpios.gpio15.isActive}
            rotation={90}
            direction="left"
          />
          {/* 
          <image
            href="/scada/right-tee-pipe.svg"
            x="804"
            y="279"
            width="75"
            height="65"
          /> */}

          <image
            href="/scada/left-bottom-elbow-pipe.svg"
            x="804"
            y="0"
            width="75"
            height="65"
          />
          <image
            href="/scada/left-tee-pipe.svg"
            x="673"
            y="160"
            width="80"
            height="70"
          />
          <image
            href="/scada/bottom-tee-pipe.svg"
            x="725"
            y="0"
            width="105"
            height="65"
          />
          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="660"
            y="0"
            width="105"
            height="65"
          />
          <HorizontalWheelValve
            x={765}
            y={65}
            width={105}
            height={95}
            rotation={90}
            isOpen={gpios.gpio8.isActive}
            onClick={() => handleOpenCloseValve("gpio8")}
            gpio="gpio8"
            controlId={gpios.gpio8.controlId}
          />

          <AnimatedPipe
            x={812}
            y={65}
            width={70}
            height={250}
            isFlowing={gpios.gpio15.isActive}
            rotation={90}
            direction="right"
          />

          <ShortPipe
            x={812}
            y={315}
            width={70}
            height={63}
            isFlowing={gpios.gpio15.isActive}
            direction="right"
            rotation={90}
          />

          <image
            href="/scada/left-tee-pipe.svg"
            x="735"
            y="378"
            width="85"
            height="70"
          />
          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="735"
            y="448"
            width="85"
            height="70"
          />

          <ValveControl
            x={665}
            y={448}
            width={85}
            height={70}
            isOpen={gpios.gpio7.isActive}
            onClick={() => handleOpenCloseValve("gpio7")}
            gpio="gpio7"
            controlId={gpios.gpio7.controlId}
          />

          <AnimatedPipe
            x={472}
            y={357}
            width={270}
            height={110}
            isFlowing={gpios.gpio15.isActive}
          />

          <ShortPipe
            x={340}
            y={378}
            width={195}
            height={68}
            isFlowing={gpios.gpio15.isActive}
            direction="left"
          />

          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="272"
            y="378"
            width="195"
            height="68"
          />
          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="272"
            y="445"
            width="195"
            height="68"
          />

          <ValveControl
            x={258}
            y={444}
            width={85}
            height={70}
            isOpen={gpios.gpio6.isActive}
            gpio="gpio6"
            controlId={gpios.gpio6.controlId}
            onClick={() => handleOpenCloseValve("gpio6")}
          />

          <image
            href="/scada/left-tee-pipe.svg"
            x="671"
            y="230"
            width="85"
            height="70"
          />
          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="671"
            y="300"
            width="85"
            height="70"
          />

          <ValveControl
            x={600}
            y={300}
            width={85}
            height={70}
            gpio="gpio9"
            isOpen={gpios.gpio9.isActive}
            controlId={gpios.gpio9.controlId}
            onClick={() => handleOpenCloseValve("gpio9")}
          />

          <AnimatedPipe
            x={405}
            y={210}
            width={270}
            height={110}
            isFlowing={gpios.gpio8.isActive}
          />

          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="273"
            y="231"
            width="195"
            height="68"
          />
          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="273"
            y="298"
            width="195"
            height="68"
          />

          <ValveControl
            x={259}
            y={297}
            width={85}
            height={70}
            isOpen={gpios.gpio10.isActive}
            onClick={() => handleOpenCloseValve("gpio10")}
            gpio="gpio10"
            controlId={gpios.gpio10.controlId}
          />

          <image
            href="/scada/top-right-elbow-pipe.svg"
            x="545"
            y="160"
            width="195"
            height="70"
          />
          <image
            href="/scada/left-tee-pipe.svg"
            x="600"
            y="90"
            width="85"
            height="70"
          />
          <image
            href="/scada/left-bottom-elbow-pipe.svg"
            x="605"
            y="25"
            width="75"
            height="65"
          />

          <AnimatedPipe
            x={340}
            y={3}
            width={270}
            height={110}
            isFlowing={gpios.gpio8.isActive}
          />

          <ValveControl
            x={530}
            y={90}
            width={85}
            height={70}
            isOpen={gpios.gpio11.isActive}
            onClick={() => handleOpenCloseValve("gpio11")}
            gpio="gpio11"
            controlId={gpios.gpio11.controlId}
          />

          <image
            href="/scada/bottom-right-elbow-pipe.svg"
            x="208"
            y="24"
            width="195"
            height="68"
          />
          <image
            href="/scada/left-top-elbow-pipe.svg"
            x="208"
            y="92"
            width="195"
            height="68"
          />

          <ValveControl
            x={196}
            y={92.5}
            width={83}
            height={67}
            isOpen={gpios.gpio12.isActive}
            onClick={() => handleOpenCloseValve("gpio12")}
            gpio="gpio12"
            controlId={gpios.gpio12.controlId}
          />

          <AnimatedPipe
            x={35}
            y={68}
            width={170}
            height={110}
            isFlowing={gpios.gpio12.isActive}
            direction="left"
          />
          <AnimatedPipe
            x={35}
            y={95}
            width={170}
            height={110}
            isFlowing={gpios.gpio12.isActive}
            direction="left"
          />

          <AnimatedPipe
            x={368}
            y={65}
            width={170}
            height={110}
            isFlowing={gpios.gpio11.isActive}
            direction="left"
          />
          <AnimatedPipe
            x={368}
            y={90}
            width={170}
            height={110}
            isFlowing={gpios.gpio11.isActive}
            direction="left"
          />

          <AnimatedPipe
            x={438}
            y={270}
            width={170}
            height={110}
            isFlowing={gpios.gpio9.isActive}
            direction="left"
          />
          <AnimatedPipe
            x={438}
            y={300}
            width={170}
            height={110}
            isFlowing={gpios.gpio9.isActive}
            direction="left"
          />

          <AnimatedPipe
            x={95}
            y={255}
            width={170}
            height={110}
            isFlowing={gpios.gpio10.isActive}
            direction="left"
          />
          <AnimatedPipe
            x={95}
            y={285}
            width={170}
            height={110}
            isFlowing={gpios.gpio10.isActive}
            direction="left"
          />

          <AnimatedPipe
            x={95}
            y={440}
            width={170}
            height={110}
            isFlowing={gpios.gpio6.isActive}
            direction="left"
          />
          <AnimatedPipe
            x={95}
            y={462}
            width={170}
            height={110}
            isFlowing={gpios.gpio6.isActive}
            direction="left"
          />

          <AnimatedPipe
            x={500}
            y={420}
            width={170}
            height={110}
            isFlowing={gpios.gpio7.isActive}
            direction="left"
          />
          <AnimatedPipe
            x={500}
            y={450}
            width={170}
            height={110}
            isFlowing={gpios.gpio7.isActive}
            direction="left"
          />

          {/* <Popover
          content={
            <div>
              <p>Soil Moisture: 45%</p>
              <p>Light Intensity: 75000 lux</p>
              <p>Soil Temperature: 28°C</p>
              <p>EC: 2.1 mS/cm</p>
              <p>pH: 6.5</p>
            </div>
          }
          title="Climate Node 1"
          trigger="hover"
        > */}

          {/* 1.5 Acre  Zone 2 */}
          {sensorData["zn6b313f8c"] && (
            <g style={{ cursor: "pointer" }}>
              {/* EC Indicator */}

              <Tooltip title="EC">
                <g transform="translate(45, 172)">
                  {/* EC Droplet */}
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#4FC3F7"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {/* EC Text */}
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    EC
                  </text>
                  {/* Animated waves */}
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="39"
                    y="8"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn6b313f8c"]?.PMELE1A2B3A?.currentValue ?? 0}{" "}
                    mS/m
                  </text>
                </g>
              </Tooltip>

              <Tooltip title="PH">
                <g transform="translate(170, 195)">
                  {/* pH Droplet */}
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#7E57C2"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {/* pH Text */}
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    pH
                  </text>
                  {/* Animated waves */}
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="23"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn6b313f8c"]?.PMPH1A2B3C1?.currentValue ?? 0}
                  </text>
                </g>
              </Tooltip>

              <Tooltip
                title={
                  <div>
                    <p>
                      Nitrogen:{" "}
                      {renderWeatherValue(
                        "PMNITROGEN1",
                        sensorData["zn6b313f8c"]
                      )}
                    </p>
                    <p>
                      Phosphorous:{" "}
                      {renderWeatherValue(
                        "PMPHOSPHOROUS",
                        sensorData["zn6b313f8c"]
                      )}
                    </p>
                    <p>
                      Potassium:{" "}
                      {renderWeatherValue(
                        "PMPOTASSIUM",
                        sensorData["zn6b313f8c"]
                      )}
                    </p>
                    <p>
                      Soil Moisture:{" "}
                      {renderWeatherValue(
                        "PMSOILHUMID",
                        sensorData["zn6b313f8c"]
                      )}
                    </p>
                    <p>
                      Soil Temperature:{" "}
                      {renderWeatherValue(
                        "PMSOILTEMP",
                        sensorData["zn6b313f8c"]
                      )}
                    </p>
                  </div>
                }
              >
                <g transform="translate(48, 202)">
                  <rect
                    x="-15"
                    y="-10"
                    width="65"
                    height="20"
                    rx="10"
                    fill="#8D6E63"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </rect>
                  <text
                    x="17"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    Soil Sensor +3
                  </text>
                </g>
              </Tooltip>

              {/* Humidity Indicator */}
              <Tooltip title="Temperature Humidity">
                <g transform="translate(110, 195)">
                  {/* Droplet shape */}
                  <path
                    d="M0,-10 C0,-10 8,0 8,5 C8,11 4,15 0,15 C-4,15 -8,11 -8,5 C-8,0 0,-10 0,-10"
                    fill="#4FC3F7"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  {/* Animated wave inside droplet */}
                  <path
                    d="M-4,7 Q-2,5 0,7 T4,7"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-4,7 Q-2,5 0,7 T4,7;M-4,7 Q-2,9 0,7 T4,7;M-4,7 Q-2,5 0,7 T4,7"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <text
                    x="25"
                    y="10"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn6b313f8c"]?.PMWEATHUMID?.currentValue ?? 0} %
                  </text>
                </g>
              </Tooltip>

              {/* CO2 Indicator */}
              <Tooltip title="CO2">
                <g transform="translate(140, 175)">
                  {/* Background with gradient */}
                  <defs>
                    <radialGradient id="co2Gradient">
                      <stop offset="0%" stopColor="#FF7043" />
                      <stop offset="100%" stopColor="#FF5722" />
                    </radialGradient>
                  </defs>
                  <circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="url(#co2Gradient)"
                    opacity="0.8"
                    stroke="#fff"
                    strokeWidth="0.5"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>

                  <text
                    x="0"
                    y="3"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    CO₂
                  </text>
                  <text
                    x="35"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn6b313f8c"]?.PMCO21A2B3G?.currentValue ?? 0}{" "}
                    PPM
                  </text>
                </g>
              </Tooltip>
            </g>
          )}

          {/* 1.5 Acre  Zone 1 */}

          {sensorData["zn8287e80a"] && (
            <g style={{ cursor: "pointer" }}>
              {/* EC Indicator */}

              <Tooltip title="EC">
                <g transform="translate(340, 165)">
                  {/* EC Droplet */}
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#4FC3F7"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {/* EC Text */}
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    EC
                  </text>
                  {/* Animated waves */}
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="45"
                    y="8"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn8287e80a"]?.PMELE1A2B3A?.currentValue ?? 0}{" "}
                    mS/m
                  </text>
                </g>
              </Tooltip>

              <Tooltip title="PH">
                <g transform="translate(432, 168)">
                  {/* pH Droplet */}
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#7E57C2"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {/* pH Text */}
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    pH
                  </text>
                  {/* Animated waves */}
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="23"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn8287e80a"]?.PMPH1A2B3C1?.currentValue ?? 0}
                  </text>
                </g>
              </Tooltip>

              <Popover
                title="Soil Sensors"
                content={
                  <div>
                    <p>
                      Nitrogen:{" "}
                      {renderWeatherValue(
                        "PMNITROGEN1",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Phosphorous:{" "}
                      {renderWeatherValue(
                        "PMPHOSPHOROUS",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Potassium:{" "}
                      {renderWeatherValue(
                        "PMPOTASSIUM",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Soil Moisture:{" "}
                      {renderWeatherValue(
                        "PMSOILHUMID",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                    <p>
                      Soil Temperature:{" "}
                      {renderWeatherValue(
                        "PMSOILTEMP",
                        sensorData["zn8287e80a"]
                      )}
                    </p>
                  </div>
                }
              >
                <g transform="translate(485,170)">
                  <rect
                    x="-15"
                    y="-10"
                    width="65"
                    height="20"
                    rx="10"
                    fill="#8D6E63"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </rect>
                  <text
                    x="17"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    Soil Sensor +3
                  </text>
                </g>
              </Popover>

              {/* Humidity Indicator */}
              <Tooltip title="Temperature Humidity">
                <g transform="translate(360, 195)">
                  {/* Droplet shape */}
                  <path
                    d="M0,-10 C0,-10 8,0 8,5 C8,11 4,15 0,15 C-4,15 -8,11 -8,5 C-8,0 0,-10 0,-10"
                    fill="#4FC3F7"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  {/* Animated wave inside droplet */}
                  <path
                    d="M-4,7 Q-2,5 0,7 T4,7"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-4,7 Q-2,5 0,7 T4,7;M-4,7 Q-2,9 0,7 T4,7;M-4,7 Q-2,5 0,7 T4,7"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <text
                    x="30"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn8287e80a"]?.PMWEATHUMID?.currentValue ?? 0} %
                  </text>
                </g>
              </Tooltip>

              {/* CO2 Indicator */}
              <Tooltip title="CO2">
                <g transform="translate(430, 200)">
                  {/* Background with gradient */}
                  <defs>
                    <radialGradient id="co2Gradient">
                      <stop offset="0%" stopColor="#FF7043" />
                      <stop offset="100%" stopColor="#FF5722" />
                    </radialGradient>
                  </defs>
                  <circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="url(#co2Gradient)"
                    opacity="0.8"
                    stroke="#fff"
                    strokeWidth="0.5"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>

                  <text
                    x="0"
                    y="3"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    CO₂
                  </text>
                  <text
                    x="40"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn8287e80a"]?.PMCO21A2B3G?.currentValue ?? 0}{" "}
                    PPM
                  </text>
                </g>
              </Tooltip>
            </g>
          )}

          {/* 2.5 acre demo zone 2 */}
          {sensorData["zn9abf5b1b"] && (
            <g style={{ cursor: "pointer" }}>
              {/* EC Indicator */}

              <Tooltip title="EC">
                <g transform="translate(100, 450)">
                  {/* EC Droplet */}
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#4FC3F7"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {/* EC Text */}
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    EC
                  </text>
                  {/* Animated waves */}
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="43"
                    y="8"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn9abf5b1b"]?.PMELE1A2B3A?.currentValue ?? 0}{" "}
                    mS/m
                  </text>
                </g>
              </Tooltip>

              <Tooltip title="PH">
                <g transform="translate(195, 450)">
                  {/* pH Droplet */}
                  <path
                    d="M0,-12 C0,-12 10,0 10,6 C10,13 5,18 0,18 C-5,18 -10,13 -10,6 C-10,0 0,-12 0,-12"
                    fill="#7E57C2"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  {/* pH Text */}
                  <text
                    x="0"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    pH
                  </text>
                  {/* Animated waves */}
                  <path
                    d="M-5,8 Q-2.5,6 0,8 T5,8"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-5,8 Q-2.5,6 0,8 T5,8;M-5,8 Q-2.5,10 0,8 T5,8;M-5,8 Q-2.5,6 0,8 T5,8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>
                  <text
                    x="23"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn9abf5b1b"]?.PMPH1A2B3C1?.currentValue ?? 0}
                  </text>
                </g>
              </Tooltip>

              <Popover
                title="Soil Sensors"
                content={
                  <div>
                    <p>
                      Nitrogen:{" "}
                      {renderWeatherValue(
                        "PMNITROGEN1",
                        sensorData["zn9abf5b1b"]
                      )}
                    </p>
                    <p>
                      Phosphorous:{" "}
                      {renderWeatherValue(
                        "PMPHOSPHOROUS",
                        sensorData["zn9abf5b1b"]
                      )}
                    </p>
                    <p>
                      Potassium:{" "}
                      {renderWeatherValue(
                        "PMPOTASSIUM",
                        sensorData["zn9abf5b1b"]
                      )}
                    </p>
                    <p>
                      Soil Moisture:{" "}
                      {renderWeatherValue(
                        "PMSOILHUMID",
                        sensorData["zn9abf5b1b"]
                      )}
                    </p>
                    <p>
                      Soil Temperature:{" "}
                      {renderWeatherValue(
                        "PMSOILTEMP",
                        sensorData["zn9abf5b1b"]
                      )}
                    </p>
                  </div>
                }
              >
                <g transform="translate(120, 475)">
                  <rect
                    x="-15"
                    y="-10"
                    width="65"
                    height="20"
                    rx="10"
                    fill="#8D6E63"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </rect>
                  <text
                    x="17"
                    y="2"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    Soil Sensor +3
                  </text>
                </g>
              </Popover>

              {/* Humidity Indicator */}
              <Tooltip title="Temperature Humidity">
                <g transform="translate(45, 480)">
                  {/* Droplet shape */}
                  <path
                    d="M0,-10 C0,-10 8,0 8,5 C8,11 4,15 0,15 C-4,15 -8,11 -8,5 C-8,0 0,-10 0,-10"
                    fill="#4FC3F7"
                    opacity="0.8"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  {/* Animated wave inside droplet */}
                  <path
                    d="M-4,7 Q-2,5 0,7 T4,7"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1"
                  >
                    <animate
                      attributeName="d"
                      values="M-4,7 Q-2,5 0,7 T4,7;M-4,7 Q-2,9 0,7 T4,7;M-4,7 Q-2,5 0,7 T4,7"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </path>

                  <text
                    x="30"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn9abf5b1b"]?.PMWEATHUMID?.currentValue ?? 0} %
                  </text>
                </g>
              </Tooltip>

              {/* CO2 Indicator */}
              <Tooltip title="CO2">
                <g transform="translate(200, 475)">
                  {/* Background with gradient */}
                  <defs>
                    <radialGradient id="co2Gradient">
                      <stop offset="0%" stopColor="#FF7043" />
                      <stop offset="100%" stopColor="#FF5722" />
                    </radialGradient>
                  </defs>
                  <circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="url(#co2Gradient)"
                    opacity="0.8"
                    stroke="#fff"
                    strokeWidth="0.5"
                  >
                    <animate
                      attributeName="opacity"
                      values="0.8;1;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>

                  <text
                    x="0"
                    y="3"
                    fontSize="8"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    CO₂
                  </text>
                  <text
                    x="35"
                    y="5"
                    fontSize="12"
                    fontWeight="bold"
                    fill="#fff"
                    textAnchor="middle"
                  >
                    {sensorData["zn9abf5b1b"]?.PMCO21A2B3G?.currentValue ?? 0}{" "}
                    PPM
                  </text>
                </g>
              </Tooltip>
            </g>
          )}
          {/* </Popover> */}
        </svg>
      </div>
    </div>
  );
};

export default ScadaDesign;
