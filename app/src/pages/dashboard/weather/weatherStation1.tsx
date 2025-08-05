import "./style.scss";
import HumidityMeter from "@/components/ui/HumidityMeter";
import PressureMeter from "@/components/ui/PressureMeter";
import Rain from "@/components/ui/Rain";
import RainDrops from "@/components/ui/RainDrops";
import SunLight from "@/components/ui/SunLight";
import TemperatureMeter from "@/components/ui/TemperatureMeter";
import UVIndex from "@/components/ui/UVIndex";
import WindDirection from "@/components/ui/WindDirection";
import WindSpeed from "@/components/ui/WindSpeed";
import { Card } from "antd";
import React, { useState } from "react";
import { WiHorizonAlt } from "react-icons/wi";
import SensorGraph from "./sensorGraph";
import "./style.scss";
import { useAppSelector } from "@/hooks/redux";

// import FarmSelectors from "@/redux/farm/farmSelectors";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import Battery from "@/components/ui/Battery";

// const weatherStationDummyData = [
//   {
//     id: "67ee2c3a1c45838dbb77fad5",
//     sensorId: "snbf321b20",
//     deviceId: "67ee2c3a05164fca9cc6c566",
//     sensorComponent: "WEATHER_STATION",
//     version: "V1",
//     iotDeviceVersion: "2",
//     provider: "",
//     category: "",
//     zoneId: "fm28b4a2e4",
//     isManual: false,
//     organisationId: "or02de7ab8",
//     location: null,
//     createdBy: "",
//     updatedBy: "",
//     createdDate: "2025-04-03T06:35:38.354Z",
//     updatedDate: "2025-04-05T06:44:49.547Z",
//     parameters: [
//       {
//         parameterId: "PMTEMP1A2B3C",
//         uiLabel: "Air Temperature",
//         visiblity: "USER",
//         description: "Ambient air temperature",
//         defaultValue: "25.0",
//         minValue: "-40.0",
//         maxValue: "60.0",
//         currentValue: "27.7",
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "°C",
//         readDataType: "float",
//         writeDataType: "float",
//       },
//       {
//         parameterId: "PMHUMI4D5E6F",
//         uiLabel: "Air Humidity",
//         visiblity: "USER",
//         description: "Relative humidity in air",
//         defaultValue: "50.0",
//         minValue: "0.0",
//         maxValue: "100.0",
//         currentValue: "65",
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "%RH",
//         readDataType: "float",
//         writeDataType: "float",
//       },
//       {
//         parameterId: "PMLITE7P8Q9R",
//         uiLabel: "Light Intensity",
//         visiblity: "USER",
//         description: "Ambient light level",
//         defaultValue: "0.0",
//         minValue: "0.0",
//         maxValue: "200000.0",
//         currentValue: "94",
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "Lux",
//         readDataType: "float",
//         writeDataType: "float",
//       },
//       {
//         parameterId: "PMWSPD7G8H9I",
//         uiLabel: "Wind Speed",
//         visiblity: "USER",
//         description: "Wind speed measurement",
//         defaultValue: "0.0",
//         minValue: "0.0",
//         maxValue: "50.0",
//         currentValue: "1.7",
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "m/s",
//         readDataType: "float",
//         writeDataType: "float",
//       },
//       {
//         parameterId: "PMWDIR1J2K3L",
//         uiLabel: "Wind Direction",
//         visiblity: "USER",
//         description: "Wind direction in degrees",
//         defaultValue: "0.0",
//         minValue: "0.0",
//         maxValue: "360.0",
//         currentValue: "0.0",
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "°",
//         readDataType: "float",
//         writeDataType: "float",
//       },
//       {
//         parameterId: "PMGUST1B2C3D",
//         uiLabel: "Peak Wind Gust",
//         visiblity: "USER",
//         description: "Maximum wind gust speed",
//         defaultValue: "0.0",
//         minValue: "0.0",
//         maxValue: "100.0",
//         currentValue: "1.1",
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "m/s",
//         readDataType: "float",
//         writeDataType: "float",
//       },
//       {
//         parameterId: "PMRAIN4M5N6O",
//         uiLabel: "Rainfall Intensity",
//         visiblity: "USER",
//         description: "Rainfall per hour",
//         defaultValue: "0.0",
//         minValue: "0.0",
//         maxValue: "300.0",
//         currentValue: "0.0",
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "mm/h",
//         readDataType: "float",
//         writeDataType: "float",
//       },

//       {
//         parameterId: "PMCRAI4E5F6G",
//         uiLabel: "Cumulative Rainfall",
//         visiblity: "USER",
//         description: "Total rainfall over time",
//         defaultValue: "0.0",
//         minValue: "0.0",
//         maxValue: "999999.0",
//         currentValue: 0,
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "mm",
//         readDataType: "float",
//         writeDataType: "float",
//       },
//       {
//         parameterId: "PMUVIN1S2T3U",
//         uiLabel: "UV Index",
//         visiblity: "USER",
//         description: "Ultraviolet radiation index",
//         defaultValue: "0.0",
//         minValue: "0.0",
//         maxValue: "15.0",
//         currentValue: "0.5",
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "",
//         readDataType: "float",
//         writeDataType: "float",
//       },
//       {
//         parameterId: "PMPRES4V5W6X",
//         uiLabel: "Pressure",
//         visiblity: "USER",
//         description: "Atmospheric pressure",
//         defaultValue: "1013.0",
//         minValue: "300.0",
//         maxValue: "1100.0",
//         currentValue: "0.0",
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "hPa",
//         readDataType: "float",
//         writeDataType: "float",
//       },
//       {
//         parameterId: "PMBATT7Y8Z9A",
//         uiLabel: "Battery Level",
//         visiblity: "SYSTEM",
//         description: "Battery status (0-100%)",
//         defaultValue: "100",
//         minValue: "0",
//         maxValue: "100",
//         currentValue: 5,
//         setting: null,
//         isWriteable: false,
//         isSchedule: false,
//         scheduleCount: null,
//         maxSchedule: null,
//         schedule: null,
//         isGraph: true,
//         unit: "%",
//         readDataType: "float",
//         writeDataType: "float",
//       },
//     ],
//   },
// ];

const WeatherStation: React.FC = () => {
  // const dispatch = useAppDispatch();
  // const parameters = weatherStationDummyData[0].parameters;
  // const farmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);

  const getIcon = (param: any) => {
    // Standardize icon size
    const iconStyle = {
      fontSize: "28px",
      width: "28px",
      height: "28px",
    };

    switch (param.parameterId) {
      case "PMTEMP1A2B3C":
        return <TemperatureMeter value={+param.currentValue} />;
      case "PMHUMI4D5E6F":
        return <HumidityMeter value={+param.currentValue} />;
      case "PMWSPD7G8H9I":
        return <WindSpeed />;
      case "PMWDIR1J2K3L":
        return <WindDirection degree={+param.currentValue} />;
      case "PMRAIN4M5N6O":
        return <RainDrops />;
      case "PMLITE7P8Q9R":
        return <SunLight />;
      case "PMUVIN1S2T3U":
        return <UVIndex value={+param.currentValue} width={100} height={100} />;
      case "PMPRES4V5W6X":
        return <PressureMeter value={+param.currentValue} />;
      case "PMBATT7Y8Z9A":
        return <Battery value={+param.currentValue} />;
      case "PMGUST1B2C3D":
        return <WindSpeed width={40} height={40} />;
      case "PMCRAI4E5F6G":
        return <Rain />;
      default:
        return <WiHorizonAlt style={{ ...iconStyle, color: "#868e96" }} />;
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSensor, setSelectedSensor] = useState<any>(null);

  const weatherData = useAppSelector(DashboardSelectors.SelectWeatherStation);

  const handleGraphClick = (param: any) => {
    setSelectedSensor(param);
    setIsModalOpen(true);
  };

  // useEffect(() => {
  //   if (farmId) {
  //     dispatch(DashboardActions.requestWeatherStation());
  //   }
  // }, [farmId]);

  return (
    <div className="weather-dashboard">
      <div className="weather-dashboard__grid">
        {weatherData.length > 0 &&
          weatherData[0]?.parameters?.map((param: any) => (
            <Card
              key={param.parameterId}
              className="weather-dashboard__card"
              hoverable
              onClick={(e) => {
                e.stopPropagation();
                handleGraphClick({
                  ...param,
                  sensorId: weatherData[0].sensorId,
                });
              }}
            >
              <div className="weather-dashboard__card-header">
                <div className="weather-dashboard__card-value">
                  {param.currentValue} {param.unit}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {getIcon(param)}
                </div>
              </div>
              <span className="weather-dashboard__card-label">
                {param.uiLabel}
              </span>
            </Card>
          ))}
      </div>
      <SensorGraph
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        sensor={selectedSensor}
      />
    </div>
  );
};

export default WeatherStation;
