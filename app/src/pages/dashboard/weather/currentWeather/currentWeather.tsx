import { getTranslation } from "@/translation/i18n";
import { Flex, Spin } from "antd";
import { useEffect, useState } from "react";
import WeatherIcon from "./weatherIcon";
import { FaLongArrowAltUp, FaLongArrowAltDown } from "react-icons/fa";
import { WiCloudyWindy } from "react-icons/wi";
import { MdCompress } from "react-icons/md";
import { FaDroplet } from "react-icons/fa6";
import {
  CurrentWeatherInfo,
  FeelsLike,
  HighLowContainer,
  InfoRow,
  WeatherDegree,
} from "./styled";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { roundToOneDecimal } from "@/utilities/maths";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import AlertError from "@/components/common/error/AlertError";
import { LoadingOutlined } from "@ant-design/icons";
import { SlCalender, SlLocationPin } from "react-icons/sl";
import moment from "moment";
import TemperatureGraph from "./temperatureGraph";
import "./style.scss";
import { WEATHER_TIME } from "@/utilities/time";

const selectError = makeSelectErrorModel();

interface CurrentWeatherProps {
  lastUpdated?: Date | null;
  setLastUpdated?: (lastUpdated: Date | null) => void;
}

const CurrentWeather = ({
  lastUpdated,
  setLastUpdated,
}: CurrentWeatherProps) => {
  const [data, setData] = useState<number[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const dispatch = useAppDispatch();
  const selectedFarmId = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm = useAppSelector((state) =>
    FarmSelectors.SelectFarmByFarmId(state, selectedFarmId)
  );
  const currentWeather = useAppSelector(
    FarmSelectors.SelectSelectedFarmCurrentWeather
  );
  const foreCast = useAppSelector(
    FarmSelectors.SelectSelectedThreeHourlyForecast
  );
  const loading = useAppSelector((state) =>
    requestingSelector(state, [FarmActions.GET_FARM_CURRENT_WEATHER])
  );
  const error = useAppSelector((state) =>
    selectError(state, [FarmActions.GET_FARM_CURRENT_WEATHER_FINISHED])
  );
  const { main, wind } = currentWeather || {};
  useEffect(() => {
    if (selectedFarmId) {
      dispatch(FarmActions.getCurretFarmWeather(selectedFarmId));
      dispatch(FarmActions.getFarmThreeHourlyForecast(selectedFarmId));
      if (setLastUpdated) setLastUpdated(new Date());
    }
  }, [selectedFarmId]);

  useEffect(() => {
    if (foreCast) {
      const data: number[] = [];
      const categories: string[] = [];
      foreCast?.list?.forEach((ele: any) => {
        data.push(ele.main.temp);
        categories.push(ele.dt_txt);
      });
      setData(data);
      setCategories(categories);
    }
  }, [foreCast, selectedFarmId]);
  if (loading)
    return (
      <Flex justify="center" style={{ width: "100%" }}>
        <Spin
          indicator={<LoadingOutlined data-testid="loader" spin />}
          size="large"
        />
      </Flex>
    );

  if (error) return <AlertError error={error} />;

  if (!currentWeather) {
    return null;
  }

  return (
    <div>
      <div style={{ height: "90%" }}>
        <div className="temperature-icon">
          <div>
            <WeatherIcon
              code={currentWeather?.weather[0]?.id}
              height="100px"
              width="100px"
            />
          </div>
          <div>
            <div
              style={{
                fontSize: "200%",
                color: "#5F6368",
              }}
            >
              {roundToOneDecimal(main?.temp)}°C
            </div>
          </div>
        </div>
        <div style={{ fontSize: "18px", color: "#5F6368" }}>
          {currentWeather?.weather[0].description}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            marginTop: "15px",
          }}
        >
          <div style={{ display: "flex", gap: "15px" }}>
            <div
              style={{
                minWidth: "15px",
                height: "15px",
                marginTop: "4px",
              }}
            >
              <SlLocationPin />
            </div>
            <div style={{ color: "#5F6368" }}>
              {selectedFarm?.location?.address || "Pune"}
            </div>
          </div>

          <div style={{ display: "flex", gap: "15px" }}>
            <div style={{ minWidth: "15px", height: "15px", marginTop: "2px" }}>
              <SlCalender />
            </div>

            <div style={{ color: "#5F6368" }}>
              {moment(lastUpdated).format(WEATHER_TIME)}
            </div>
          </div>
        </div>
      </div>
      <div style={{ marginTop: "20px" }}>
        <CurrentWeatherInfo>
          <FeelsLike>
            {getTranslation("farm.weather.feelsLike")} {main?.feels_like}
            <sup>&deg;</sup> C
          </FeelsLike>
          <HighLowContainer>
            <WeatherDegree>
              <FaLongArrowAltUp />
              {main?.temp_max}
              <sup>&deg;</sup>C
            </WeatherDegree>
            <WeatherDegree>
              <FaLongArrowAltDown />
              {main?.temp_min}C<sup>&deg;</sup>
            </WeatherDegree>
          </HighLowContainer>
          <InfoRow>
            <div>
              <FaDroplet />
              {getTranslation("farm.weather.humidity")}
            </div>
            <span>{main?.humidity}%</span>
          </InfoRow>
          <InfoRow>
            <div>
              <WiCloudyWindy />
              {getTranslation("farm.weather.wind")}
            </div>
            <span>{`${wind?.speed} kph`}</span>
          </InfoRow>
          <InfoRow>
            <div>
              <MdCompress />
              {getTranslation("farm.weather.rain")}
            </div>
            <span>{`${main?.pressure} hPa`}</span>
          </InfoRow>
        </CurrentWeatherInfo>
      </div>
      <div style={{ marginTop: "10px" }}>
        <TemperatureGraph data={data} categories={categories} />
      </div>
    </div>
  );
};

export default CurrentWeather;
