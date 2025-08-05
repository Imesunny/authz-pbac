import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import DashboardActions from "@/redux/dashboard/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { useEffect } from "react";
import DashboardHeader from "./dashboardHeader";
import DashboardPolyhouse from "./polyhouseDetails";
import "./style.scss";
import Weather from "./weather";
// import WeatherStationDashboard from "./weather/weatherStation";
import WeatherStationUpdated from "./weatherStation";
import { Sensor } from "../polyhouse/types";
import DashboardSelectors from "@/redux/dashboard/dashboardSelector";

const Dashboard = () => {
  const dispatch = useAppDispatch();
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  const weatherData: Sensor[] = useAppSelector(
    DashboardSelectors.SelectWeatherStation
  );

  const isExternalWeatherStationData =
    weatherData?.length > 0 &&
    weatherData.find(
      (sensor: Sensor) => sensor?.sensorComponent === "WEATHER_STATION"
    )
      ? true
      : false;

  useEffect(() => {
    if (selectedFarmId) {
      dispatch(DashboardActions.requestFarmMetrics(selectedFarmId));
      dispatch(DashboardActions.requestFarmCost(selectedFarmId));
      dispatch(DashboardActions.requestWeatherStation(selectedFarmId));
    }
    if (selectedFarm && selectedFarm.device && selectedFarm.device.deviceId)
      dispatch(
        DashboardActions.requestPolyhouseSensor(selectedFarm.device.deviceId)
      );
  }, [selectedFarmId]);

  return (
    <div>
      <div className="dashboardMain">
        <div className="dashboardLeft">
          <DashboardHeader />
          <DashboardPolyhouse />
        </div>
        <div className="dashboardRight">
          {isExternalWeatherStationData ? (
            <WeatherStationUpdated />
          ) : (
            <Weather />
          )}
        </div>
      </div>

      {/* <WeatherStation /> */}
    </div>
  );
};

export default Dashboard;
