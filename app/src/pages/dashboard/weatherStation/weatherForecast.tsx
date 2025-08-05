import CloudyIcon from "@/assets/images/weather/cloudy-n.svg";
import HazeIcon from "@/assets/images/weather/haze-n.svg";
import HeavyRainIcon from "@/assets/images/weather/heavy-rain-n.svg";
import PartlyCloudyIcon from "@/assets/images/weather/partly-cloudy-n.svg";
import RainIcon from "@/assets/images/weather/rain-n.svg";
import SleetIcon from "@/assets/images/weather/sleet-n.svg";
import SnowIcon from "@/assets/images/weather/snow-n.svg";
import SunnyIcon from "@/assets/images/weather/sunny-n.svg";
import ThunderstormIcon from "@/assets/images/weather/thunderstorm-n.svg";
import AlertError from "@/components/common/error/AlertError";
import WeatherDetailRow from "@/components/common/WeatherDetailRow";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { makeSelectErrorModel } from "@/redux/error/errorSelector";
import FarmActions from "@/redux/farm/action";
import FarmSelectors from "@/redux/farm/farmSelectors";
import requestingSelector from "@/redux/requesting/requestingSelector";
import { roundToOneDecimal } from "@/utilities/maths";
import { getDateFromTimeStamp } from "@/utilities/time";
import { LoadingOutlined } from "@ant-design/icons";
import { Flex } from "antd";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { DailyWeather } from "../types";

const selectError = makeSelectErrorModel();

interface IWeatherIconProps {
  code: number;
  big?: boolean;
  height?: string;
  width?: string;
}

const WeatherIcon: React.FC<IWeatherIconProps> = (props) => {
  let Icon: string;

  switch (props.code) {
    // Clear
    case 800:
      Icon = SunnyIcon;
      break;

    // Cloud
    case 801:
    case 802:
      Icon = PartlyCloudyIcon;
      break;
    case 803:
    case 804:
      Icon = CloudyIcon;
      break;

    // Rain
    case 500:
    case 501:
    case 520:
    case 521:
    case 511:
      Icon = RainIcon;
      break;
    case 502:
    case 503:
    case 504:
    case 522:
    case 531:
      Icon = HeavyRainIcon;
      break;

    // Drizzle
    case 300:
    case 301:
    case 302:
    case 310:
    case 311:
    case 312:
    case 313:
    case 314:
    case 321:
      Icon = RainIcon;
      break;

    // Thunderstorm
    case 200:
    case 201:
    case 202:
    case 210:
    case 211:
    case 212:
    case 221:
    case 230:
    case 231:
    case 232:
      Icon = ThunderstormIcon;
      break;

    // Snow
    case 600:
    case 601:
    case 602:
    case 612:
    case 613:
    case 615:
    case 616:
    case 620:
    case 621:
    case 622:
      Icon = SnowIcon;
      break;
    case 611:
      Icon = SleetIcon;
      break;

    // Atmosphere
    case 701:
    case 711:
    case 721:
    case 731:
    case 741:
    case 751:
    case 761:
    case 762:
    case 771:
    case 781:
      Icon = HazeIcon;
      break;

    default:
      Icon = SunnyIcon;
  }
  // Update the WeatherIcon component's image size
  return (
    <img
      src={Icon}
      alt="weather-icon"
      style={{ height: "24px", width: "24px" }}
    />
  );
};

const WeatherForecast: React.FC = () => {
  const dispatch = useAppDispatch();
  const currentFarm = useAppSelector(FarmSelectors.SelectSelectedFarmId);
  const forecast = useAppSelector(FarmSelectors.SelectSelectedDailyForecast);
  const loading = useAppSelector((state) =>
    requestingSelector(state, [FarmActions.GET_FARM_DAILY_FORECAST])
  );
  const error = useAppSelector((state) =>
    selectError(state, [FarmActions.GET_FARM_DAILY_FORECAST_FINISHED])
  );

  const [selectForecast, setSelectForecast] = useState<DailyWeather | null>(
    null
  );

  const handleSelectForecast = (forecast: DailyWeather) => {
    if (selectForecast?.dt === forecast.dt) {
      setSelectForecast(null);
    } else {
      setSelectForecast(forecast);
    }
  };

  useEffect(() => {
    if (!forecast && currentFarm)
      dispatch(FarmActions.getFarmDailyForecast(currentFarm));
  }, [currentFarm, forecast]);

  if (loading)
    return (
      <Flex justify="center" style={{ width: "100%" }}>
        <LoadingOutlined data-testid="loader" style={{ fontSize: 24 }} spin />
      </Flex>
    );
  if (error) return <AlertError error={error} />;

  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: "15px",
          flexDirection: "column",
          padding: "10px",
          maxWidth: "100%",
          overflow: "hidden", // Add this to contain children
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "separate",
            borderSpacing: "0 15px",
          }}
        >
          <thead>
            <tr>
              <th
                style={{
                  padding: "15px",
                  backgroundColor: "rgba(0,0,0,0.05)",
                  textAlign: "left",
                  fontWeight: 600,
                  fontSize: "16px",
                  width: "40%",
                }}
              >
                Day
              </th>
              <th
                style={{
                  padding: "15px",
                  backgroundColor: "rgba(0,0,0,0.05)",
                  textAlign: "start",
                  fontWeight: 600,
                  fontSize: "16px",
                  width: "20%",
                }}
              >
                Rainfall
              </th>
              <th
                style={{
                  padding: "15px",
                  backgroundColor: "rgba(0,0,0,0.05)",

                  textAlign: "left",
                  fontWeight: 600,
                  fontSize: "16px",
                  width: "40%",
                }}
              >
                Temperature
              </th>
            </tr>
          </thead>
          <tbody>
            {forecast?.daily.map((weather: DailyWeather) => (
              <React.Fragment key={weather.dt}>
                <tr
                  onClick={() => handleSelectForecast(weather)}
                  style={{ cursor: "pointer" }}
                >
                  <td
                    style={{
                      padding: "15px",
                      backgroundColor: "white",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        alignItems: "center",
                        overflow: "hidden",
                      }}
                    >
                      <WeatherIcon code={weather.weather[0].id} />
                      <p
                        style={{
                          fontSize: "16px",
                          fontWeight: 500,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          margin: 0,
                        }}
                      >
                        {getDateFromTimeStamp(weather.dt)}
                      </p>
                    </div>
                  </td>
                  <td
                    style={{
                      padding: "15px",
                      backgroundColor: "white",

                      fontSize: "16px",
                      textAlign: "start",
                    }}
                  >
                    {weather?.rain ? weather.rain : 0}mm
                  </td>
                  <td
                    style={{
                      padding: "15px",
                      backgroundColor: "white",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        justifyContent: "space-between",
                      }}
                    >
                      <p
                        style={{
                          fontSize: "16px",
                          whiteSpace: "nowrap",
                          margin: 0,
                        }}
                      >
                        {roundToOneDecimal(weather.temp.min)}°C /{" "}
                        {roundToOneDecimal(weather.temp.max)}°C
                      </p>
                      <IoIosArrowDown
                        fontSize={20}
                        style={{
                          transform:
                            selectForecast?.dt === weather.dt
                              ? "rotate(180deg)"
                              : "rotate(0deg)",
                          transition: "transform 0.3s ease",
                        }}
                      />
                    </div>
                  </td>
                </tr>
                {selectForecast?.dt === weather.dt && (
                  <td colSpan={3} style={{ padding: 0 }}>
                    <WeatherDetailRow
                      label="Rainfall"
                      value={`${weather?.rain ? weather.rain : 0} mm`}
                      // value={`${weather.pop * 100} mm`}
                      isFirst={true}
                    />
                    <WeatherDetailRow
                      label="Humidity"
                      value={`${weather.humidity}%`}
                    />
                    <WeatherDetailRow
                      label="Wind speed"
                      value={`${roundToOneDecimal(weather.wind_speed)} km/h`}
                    />
                    <WeatherDetailRow
                      label="Cloud"
                      value={`${weather.clouds}%`}
                    />
                    <WeatherDetailRow
                      label="Sunrise"
                      value={dayjs(weather.sunrise * 1000).format("hh:mm A")}
                    />
                    <WeatherDetailRow
                      label="Sunset"
                      value={dayjs(weather.sunset * 1000).format("hh:mm A")}
                      isLast={true}
                    />
                  </td>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WeatherForecast;
