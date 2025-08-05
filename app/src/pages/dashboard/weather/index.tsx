import Button from "@/components/common/button";
import Card from "@/components/ui/card";
import { getTranslation } from "@/translation/i18n";
import { Collapse, Flex, Tooltip } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import CurrentWeather from "./currentWeather/currentWeather";
import "./style.scss";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { useState } from "react";
import { CollapseProps } from "antd/lib";
import Forecast from "./foreCast/forecast";

const Weather = () => {
  const dispatch = useAppDispatch();
  const [lastUpdated, setLastUpdated] = useState<null | Date>(null);
  const currentFarm = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const isCurrentWeatherLoading = useAppSelector((state) =>
    requestingSelector(state, [FarmActions.GET_FARM_CURRENT_WEATHER])
  );

  const [isForecatOpen, setIsForecastOpen] = useState(false);
  const items: CollapseProps["items"] = [
    {
      key: "1",
      label: (
        <div data-testid={"forecast-button"}>
          {getTranslation("farmWeather.seeWeatherForecast")}
        </div>
      ),
      children: <Forecast isOpen={isForecatOpen} />,
      onClick: () => {
        setIsForecastOpen(!isForecatOpen);
      },
    },
  ];
  const onRefresh = () => {
    dispatch(FarmActions.getCurretFarmWeather(currentFarm));
    setLastUpdated(new Date());
  };
  return (
    <div>
      <Card
        bordered={false}
        title={getTranslation("farm.weather")}
        style={{ borderRadius: "10px", padding: "0" }}
        extra={
          <Flex gap={20}>
            <Tooltip title={getTranslation("global.refresh")}>
              <Button
                className="refreshButton"
                onClick={onRefresh}
                loading={isCurrentWeatherLoading}
                icon={<ReloadOutlined />}
                label={""}
                data-testid="mortalityRate-refresh-button"
                type="default"
              />
            </Tooltip>
          </Flex>
        }
      >
        <CurrentWeather
          lastUpdated={lastUpdated}
          setLastUpdated={setLastUpdated}
        />

        <Collapse className="weather-collapse" items={items} ghost />
      </Card>
    </div>
  );
};

export default Weather;
