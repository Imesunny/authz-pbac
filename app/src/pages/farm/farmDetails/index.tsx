import { useEffect, useState } from "react";
import EnergyMeterSensor from "./energyMeterSensor";
import FarmHeader from "./farmHeader";
import DashboardActions from "@/redux/dashboard/action";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";
import { useParams } from "react-router-dom";
import { Sensor } from "@/pages/polyhouse/types";
import SensorGraph from "@/pages/dashboard/weather/sensorGraph";
import WaterFlowSensor from "./waterFlowSensor";
import WaterPressureSensor from "./waterPressureSensor";

const ENERGY_METER = "ENERGY_METER";
const WATER_FLOW_METER = "WATER_FLOW_METER";
const WATER_PRESSURE_SENSOR = "WATER_PRESSURE_SENSOR";

const WATER_PRESSURE_SENSOR_PARAMETERID = {
  WATER_PRESSURE: "PMWATERPRES",
};

const FarmDetails = () => {
  const dispatch = useAppDispatch();
  const param = useParams();

  const [energyMeterSensor, setEnergyMeterSensor] = useState<Sensor[] | null>(
    null
  );
  const [waterFlowMeterSensor, setWaterFlowMeterSensor] = useState<
    Sensor[] | null
  >(null);
  const [waterPressureSensor, setWaterPressureSensor] = useState<
    Sensor[] | null
  >(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSensor, setSelectedSensor] = useState<any>(null);
  const weatherData: Sensor[] = useAppSelector(
    DashboardSelectors.SelectWeatherStation
  );
  useEffect(() => {
    dispatch(DashboardActions.requestWeatherStation(param.farmId));
  }, []);

  useEffect(() => {
    if (weatherData && weatherData.length > 0) {
      const updatedEnergyMeterSensor = weatherData.filter((sensor) =>
        sensor.sensorComponent.includes(ENERGY_METER)
      );
      setEnergyMeterSensor(updatedEnergyMeterSensor);

      const updatedWaterFlowMeterSensor = weatherData.filter((sensor) =>
        sensor.sensorComponent.includes(WATER_FLOW_METER)
      );

      setWaterFlowMeterSensor(updatedWaterFlowMeterSensor);

      const waterPressure = weatherData.filter((sensor) =>
        sensor.sensorComponent.includes(WATER_PRESSURE_SENSOR)
      );
      const updatedWaterPressureSensor = waterPressure.map((sensor) => {
        return {
          ...sensor,
          parameters: sensor.parameters.filter(
            (parameter) =>
              parameter.parameterId ===
              WATER_PRESSURE_SENSOR_PARAMETERID.WATER_PRESSURE
          ),
        };
      });
      setWaterPressureSensor(updatedWaterPressureSensor);
    }
  }, [weatherData]);

  const handleGraphClick = (param: any) => {
    setSelectedSensor(param);
    setIsModalOpen(true);
  };

  return (
    <div>
      <FarmHeader />

      {energyMeterSensor && energyMeterSensor.length > 0 && (
        <div className="sensors-section">
          <h2 className="sensors-title">Energy Monitoring</h2>
          <div className="sensors-container">
            {energyMeterSensor.map((sensor: Sensor) => {
              return sensor.parameters.map((parameter) => (
                <div key={parameter.parameterId} className="sensor-item">
                  <EnergyMeterSensor
                    parameter={{
                      ...parameter,
                      sensorId: sensor.sensorId,
                    }}
                    onClick={handleGraphClick}
                  />
                </div>
              ));
            })}
          </div>
        </div>
      )}

      {waterFlowMeterSensor && waterFlowMeterSensor.length > 0 && (
        <div className="sensors-section">
          <h2 className="sensors-title">Water Usage</h2>
          <div className="sensors-container">
            {waterFlowMeterSensor.map((sensor: Sensor) => {
              return sensor.parameters.map((parameter) => (
                <div
                  key={parameter.parameterId}
                  className="sensor-item"
                  onClick={() =>
                    handleGraphClick({
                      ...parameter,
                      sensorId: sensor.sensorId,
                    })
                  }
                >
                  <WaterFlowSensor parameter={parameter} />
                </div>
              ));
            })}
          </div>
        </div>
      )}

      {waterPressureSensor && waterPressureSensor.length > 0 && (
        <div className="sensors-section">
          <h2 className="sensors-title">Water Pressure</h2>
          <div className="sensors-container">
            {waterPressureSensor.map((sensor: Sensor) => {
              return sensor.parameters.map((parameter) => (
                <div
                  key={parameter.parameterId}
                  className="sensor-item"
                  onClick={() =>
                    handleGraphClick({
                      ...parameter,
                      sensorId: sensor.sensorId,
                    })
                  }
                >
                  <WaterPressureSensor parameter={parameter} />
                </div>
              ));
            })}
          </div>
        </div>
      )}
      <SensorGraph
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        sensor={selectedSensor}
      />
    </div>
  );
};

export default FarmDetails;
