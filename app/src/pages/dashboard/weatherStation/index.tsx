import Button from "@/components/common/button";
import FullAlertError from "@/components/common/error/FullAlertError";
import PageLoading from "@/components/common/loading/PageLoading";
import Battery from "@/components/ui/Battery";
import Card from "@/components/ui/card";
import HumidityMeter from "@/components/ui/HumidityMeter";
import PressureMeter from "@/components/ui/PressureMeter";
import Rain from "@/components/ui/Rain";
import RainDrops from "@/components/ui/RainDrops";
import SunLight from "@/components/ui/SunLight";
import TemperatureMeter from "@/components/ui/TemperatureMeter";
import UVIndex from "@/components/ui/UVIndex";
import WindDirection from "@/components/ui/WindDirection";
import WindSpeed from "@/components/ui/WindSpeed";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DashboardActions from "@/redux/dashboard/action";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { getTranslation } from "@/translation/i18n";
import { roundToTwoDecimals } from "@/utilities/maths";
import { getWindDirection } from "@/utilities/nameUtils";
import { ReloadOutlined } from "@ant-design/icons";
import { Divider, Tooltip } from "antd";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { FaMapMarkerAlt } from "react-icons/fa";
import { WiHorizonAlt } from "react-icons/wi";
import SensorGraph from "../weather/sensorGraph";
import "./style.scss";
import WeatherForecast from "./weatherForecast";
import { Parameter, Sensor } from "@/pages/polyhouse/types";

// // Add these interfaces at the top after imports
// interface WeatherParameter {
//   parameterId: string;
//   uiLabel: string;
//   currentValue: string | number;
//   unit: string;
//   description?: string;
//   defaultValue?: string;
//   minValue?: string;
//   maxValue?: string;
//   isWriteable?: boolean;
//   isGraph?: boolean;
// }

export interface WeatherData {
  sensorId: string;
  parameters: Parameter[];
  updatedDate: string | Date;
}

// Update the getIcon function with proper typing
const getIcon = (param: Parameter): React.ReactElement => {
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

const getUnit = (param: Parameter): string => {
  if (param.parameterId === "PMWDIR1J2K3L") {
    return `${param.unit} ${getWindDirection(+param.currentValue)}`;
  } else return param.unit || "";
};

const selectError = makeSelectErrorModel();

const WeatherStationUpdated = () => {
  const dispatch = useAppDispatch();

  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const weatherData: Sensor[] = useAppSelector(
    DashboardSelectors.SelectWeatherStation
  );
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );

  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [batteryDetails, setBatteryDetails] = useState<Parameter | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSensor, setSelectedSensor] = useState<any>(null);
  const [temperatureDetails, setTemperatureDetails] =
    useState<Parameter | null>(null);

  const loading = useAppSelector((state) =>
    requestingSelector(state, [DashboardActions.REQUEST_WEATHER_STATION_DATA])
  );
  const error = useAppSelector((state) =>
    selectError(state, [DashboardActions.REQUEST_WEATHER_STATION_DATA_FINISHED])
  );

  const onRefresh = () => {
    dispatch(DashboardActions.requestWeatherStation(selectedFarmId));
  };

  const handleGraphClick = (param: any) => {
    setSelectedSensor(param);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (selectedFarmId) {
      onRefresh();
    }
  }, [selectedFarmId]);

  useEffect(() => {
    if (weatherData.length > 0) {
      const weatherStationData = weatherData.find(
        (sensor: Sensor) => sensor?.sensorComponent === "WEATHER_STATION"
      );

      if (weatherStationData && weatherStationData?.parameters) {
        const params: Parameter[] = [];
        weatherStationData.parameters.forEach((param: Parameter) => {
          if (param.parameterId === "PMBATT7Y8Z9A") {
            setBatteryDetails(param);
          } else if (param.parameterId === "PMTEMP1A2B3C") {
            setTemperatureDetails(param);
          } else {
            params.push(param);
          }
        });
        setParameters(params);
      }
    }
  }, [weatherData]);

  return (
    <Card
      title="Weather Station"
      className="weather-station-container"
      extra={
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Tooltip title={getTranslation("global.refresh")}>
            <Button
              className="refreshButton"
              icon={<ReloadOutlined />}
              label={""}
              data-testid="mortalityRate-refresh-button"
              type="default"
              loading={loading}
              onClick={onRefresh}
            />
          </Tooltip>

          <Tooltip title={`${batteryDetails?.currentValue ?? 0}% Battery`}>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Battery
                value={
                  batteryDetails?.currentValue
                    ? +batteryDetails?.currentValue
                    : 0
                }
              />
            </div>
          </Tooltip>
        </div>
      }
    >
      {loading && <PageLoading />}
      {error && <FullAlertError error={error} />}
      {!loading && !error && (
        <>
          <div style={{ padding: "24px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "5px",
                flexWrap: "wrap",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  cursor: "pointer",
                }}
                onClick={() =>
                  handleGraphClick({
                    ...temperatureDetails,
                    sensorId: weatherData[0].sensorId,
                  })
                }
              >
                <TemperatureMeter
                  value={
                    temperatureDetails?.currentValue
                      ? +temperatureDetails?.currentValue
                      : 0
                  }
                  height={90}
                  width={30}
                />
                <p style={{ fontSize: "40px" }}>
                  {temperatureDetails?.currentValue ?? "-"}
                  {temperatureDetails?.unit ?? "-"}
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div>
                  <p style={{ fontSize: "13px", fontWeight: 600 }}>
                    {moment().format("dddd - DD MMMM, (hh:mm A)")}
                  </p>
                  <p style={{ fontSize: "11px", color: "#636e72" }}>
                    Current Date
                  </p>
                </div>
                <div>
                  <p
                    style={{
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  >
                    {moment(weatherData[0]?.updatedDate).format(
                      "dddd - DD MMMM, (hh:mm A)"
                    )}
                  </p>
                  <p style={{ fontSize: "11px", color: "#636e72" }}>
                    Last Updated Date
                  </p>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", marginTop: "30px" }}>
              <FaMapMarkerAlt style={{ color: "#F04438", fontSize: "16px" }} />
              <p
                style={{
                  fontSize: "12px",
                  color: "#202020",
                }}
              >
                {selectedFarm?.location?.address || "Pune"}
              </p>
            </div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "10px",
              padding: "10px",
              paddingTop: 0,
            }}
            className="weather-metrics-container"
          >
            {parameters.map((param) => (
              <React.Fragment key={param.parameterId}>
                <div
                  onClick={() =>
                    handleGraphClick({
                      ...param,
                      sensorId: weatherData[0].sensorId,
                    })
                  }
                  style={{
                    padding: "10px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  <div>
                    <p
                      style={{
                        color: "#636e72",
                        fontSize: "14px",
                      }}
                    >
                      {param.uiLabel}
                    </p>

                    <p
                      style={{
                        fontSize: "25px",
                        fontWeight: 700,
                        color: "#2d3436",
                        display: "flex",
                        alignItems: "flex-end",
                        gap: "5px",
                      }}
                    >
                      {typeof +param.currentValue === "number"
                        ? roundToTwoDecimals(+param.currentValue)
                        : param.currentValue}
                      <span
                        style={{
                          fontSize: "16px",
                          color: "#636e72",
                          marginBottom: "6px",
                        }}
                      >
                        {getUnit(param)}
                      </span>
                    </p>
                  </div>
                  <div> {getIcon(param)}</div>
                </div>
              </React.Fragment>
            ))}
          </div>

          <Divider />

          <p
            style={{
              fontSize: "20px",
              marginLeft: "15px",

              fontWeight: 600,
            }}
          >
            Weather forecast
          </p>

          <WeatherForecast />
        </>
      )}

      <SensorGraph
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        sensor={selectedSensor}
      />
    </Card>
  );
};

export default WeatherStationUpdated;
