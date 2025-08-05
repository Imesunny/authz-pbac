import "@testing-library/jest-dom";
import { setupDefaultStore } from "../utils/setupTests";
import { renderWithProvider } from "../utils/testUtils";
import CurrentWeather from "@/pages/dashboard/weather/currentWeather/currentWeather";
import { screen } from "@testing-library/dom";
import FarmActions from "@/redux/farm/action";
import userEvent from "@testing-library/user-event";
import Weather from "@/pages/dashboard/weather";
import Forecast from "@/pages/dashboard/weather/foreCast/forecast";

const currentWeather={
  coord: {
    lat: 18.5204,
    lon: 73.8567,
  },
  dt: 1727070288,
  main: {
    temp: 28.94,
    feels_like: 31.89,
    temp_min: 28.94,
    temp_max: 28.94,
    pressure: 1009,
    sea_level: 1009,
    grnd_level: 936,
    humidity: 66,
    temp_kf: null,
  },
  weather: [
    {
      id: 804,
      main: "Clouds",
      description: "overcast clouds",
      icon: "04d",
    },
  ],
  clouds: {
    all: 99,
  },
  wind: {
    speed: 2.36,
    deg: 308,
    gust: 2.38,
  },
  visibility: 10000,
  pop: null,
  sys: {
    pod: null,
  },
  dt_txt: null,
  rain: {
    "3h": null,
  },
  name: "Pune",
  timezone: 19800,
  id: 1259229,
  cod: 200,
}
const threeHourly = {
  cod: "200",
  message: 0,
  cnt: 5,
  list: [
    {
      coord: {
        lat: null,
        lon: null,
      },
      dt: 1727071200,
      main: {
        temp: 28.94,
        feels_like: 31.89,
        temp_min: 28.63,
        temp_max: 28.94,
        pressure: 1009,
        sea_level: 1009,
        grnd_level: 936,
        humidity: 66,
        temp_kf: 0.31,
      },
      weather: [
        {
          id: 500,
          main: "Rain",
          description: "light rain",
          icon: "10d",
        },
      ],
      clouds: {
        all: 99,
      },
      wind: {
        speed: 2.36,
        deg: 308,
        gust: 2.38,
      },
      visibility: 10000,
      pop: 1,
      sys: {
        pod: "d",
      },
      dt_txt: "2024-09-23 06:00:00",
      rain: {
        "3h": 2.98,
      },
      name: null,
      timezone: null,
      id: null,
      cod: null,
    },
    {
      coord: {
        lat: null,
        lon: null,
      },
      dt: 1727082000,
      main: {
        temp: 28.87,
        feels_like: 31.92,
        temp_min: 28.73,
        temp_max: 28.87,
        pressure: 1008,
        sea_level: 1008,
        grnd_level: 934,
        humidity: 67,
        temp_kf: 0.14,
      },
      weather: [
        {
          id: 501,
          main: "Rain",
          description: "moderate rain",
          icon: "10d",
        },
      ],
      clouds: {
        all: 99,
      },
      wind: {
        speed: 2.7,
        deg: 307,
        gust: 2.6,
      },
      visibility: 9441,
      pop: 1,
      sys: {
        pod: "d",
      },
      dt_txt: "2024-09-23 09:00:00",
      rain: {
        "3h": 3.16,
      },
      name: null,
      timezone: null,
      id: null,
      cod: null,
    },
    {
      coord: {
        lat: null,
        lon: null,
      },
      dt: 1727092800,
      main: {
        temp: 26.64,
        feels_like: 26.64,
        temp_min: 25.49,
        temp_max: 26.64,
        pressure: 1007,
        sea_level: 1007,
        grnd_level: 934,
        humidity: 79,
        temp_kf: 1.15,
      },
      weather: [
        {
          id: 501,
          main: "Rain",
          description: "moderate rain",
          icon: "10d",
        },
      ],
      clouds: {
        all: 100,
      },
      wind: {
        speed: 3.3,
        deg: 277,
        gust: 5.39,
      },
      visibility: 2818,
      pop: 1,
      sys: {
        pod: "d",
      },
      dt_txt: "2024-09-23 12:00:00",
      rain: {
        "3h": 4.64,
      },
      name: null,
      timezone: null,
      id: null,
      cod: null,
    },
    {
      coord: {
        lat: null,
        lon: null,
      },
      dt: 1727103600,
      main: {
        temp: 24.1,
        feels_like: 24.97,
        temp_min: 24.1,
        temp_max: 24.1,
        pressure: 1009,
        sea_level: 1009,
        grnd_level: 936,
        humidity: 92,
        temp_kf: 0,
      },
      weather: [
        {
          id: 500,
          main: "Rain",
          description: "light rain",
          icon: "10n",
        },
      ],
      clouds: {
        all: 98,
      },
      wind: {
        speed: 2.85,
        deg: 261,
        gust: 4.93,
      },
      visibility: 10000,
      pop: 1,
      sys: {
        pod: "n",
      },
      dt_txt: "2024-09-23 15:00:00",
      rain: {
        "3h": 1.86,
      },
      name: null,
      timezone: null,
      id: null,
      cod: null,
    },
    {
      coord: {
        lat: null,
        lon: null,
      },
      dt: 1727114400,
      main: {
        temp: 23.51,
        feels_like: 24.37,
        temp_min: 23.51,
        temp_max: 23.51,
        pressure: 1008,
        sea_level: 1008,
        grnd_level: 936,
        humidity: 94,
        temp_kf: 0,
      },
      weather: [
        {
          id: 500,
          main: "Rain",
          description: "light rain",
          icon: "10n",
        },
      ],
      clouds: {
        all: 99,
      },
      wind: {
        speed: 3.22,
        deg: 254,
        gust: 5.9,
      },
      visibility: 10000,
      pop: 1,
      sys: {
        pod: "n",
      },
      dt_txt: "2024-09-23 18:00:00",
      rain: {
        "3h": 2.02,
      },
      name: null,
      timezone: null,
      id: null,
      cod: null,
    },
  ],
  city: {
    id: 1259229,
    name: "Pune",
    coord: {
      lat: 18.5204,
      lon: 73.8567,
    },
    country: "IN",
    population: 9999,
    timezone: 19800,
    sunrise: 1727052818,
    sunset: 1727096413,
  },
}

const dailyForecast = {
  lat: 18.5204,
  lon: 73.8567,
  timezone: 'Asia/Kolkata',
  timezone_offset: 19800,
  daily: [
    {
      dt: 1727073000,
      sunrise: 1727052818,
      sunset: 1727096413,
      moonrise: 1727111880,
      moonset: 1727071800,
      moon_phase: 0.7,
      summary: 'Expect a day of partly cloudy with rain',
      temp: {
        day: 29.81,
        min: 22.51,
        max: 30.05,
        night: 23.53,
        eve: 26.73,
        morn: 22.55
      },
      feels_like: {
        day: 32.86,
        night: 24.37,
        eve: 29.15,
        morn: 23.34
      },
      pressure: 1007,
      humidity: 62,
      dew_point: 21.75,
      wind_speed: 3.19,
      wind_deg: 262,
      wind_gust: 5.35,
      weather: [
        {
          id: 501,
          main: 'Rain',
          description: 'moderate rain',
          icon: '10d'
        }
      ],
      clouds: 96,
      pop: 1,
      rain: 18.97,
      uvi: 8.75
    },
    {
      dt: 1727159400,
      sunrise: 1727139228,
      sunset: 1727182760,
      moonrise: 1727201760,
      moonset: 1727161920,
      moon_phase: 0.73,
      summary: 'Expect a day of partly cloudy with rain',
      temp: {
        day: 25.38,
        min: 22.5,
        max: 26.76,
        night: 22.97,
        eve: 24.28,
        morn: 22.61
      },
      feels_like: {
        day: 26.19,
        night: 23.8,
        eve: 25.11,
        morn: 23.43
      },
      pressure: 1008,
      humidity: 85,
      dew_point: 22.31,
      wind_speed: 3.77,
      wind_deg: 269,
      wind_gust: 6.44,
      weather: [
        {
          id: 501,
          main: 'Rain',
          description: 'moderate rain',
          icon: '10d'
        }
      ],
      clouds: 100,
      pop: 1,
      rain: 16.53,
      uvi: 10.03
    },
    {
      dt: 1727245800,
      sunrise: 1727225638,
      sunset: 1727269107,
      moonrise: 0,
      moonset: 1727251800,
      moon_phase: 0.75,
      summary: 'Expect a day of partly cloudy with rain',
      temp: {
        day: 24.52,
        min: 21.45,
        max: 24.67,
        night: 21.53,
        eve: 21.93,
        morn: 22.74
      },
      feels_like: {
        day: 25.3,
        night: 22.27,
        eve: 22.63,
        morn: 23.58
      },
      pressure: 1007,
      humidity: 87,
      dew_point: 21.82,
      wind_speed: 3.97,
      wind_deg: 243,
      wind_gust: 10.46,
      weather: [
        {
          id: 501,
          main: 'Rain',
          description: 'moderate rain',
          icon: '10d'
        }
      ],
      clouds: 100,
      pop: 1,
      rain: 18.38,
      uvi: 4.58
    },
    {
      dt: 1727332200,
      sunrise: 1727312047,
      sunset: 1727355454,
      moonrise: 1727291640,
      moonset: 1727341320,
      moon_phase: 0.8,
      summary: 'Expect a day of partly cloudy with rain',
      temp: {
        day: 22.37,
        min: 21.22,
        max: 22.37,
        night: 21.67,
        eve: 21.99,
        morn: 21.67
      },
      feels_like: {
        day: 23.17,
        night: 22.37,
        eve: 22.73,
        morn: 22.43
      },
      pressure: 1007,
      humidity: 96,
      dew_point: 21.27,
      wind_speed: 3.91,
      wind_deg: 238,
      wind_gust: 10.79,
      weather: [
        {
          id: 500,
          main: 'Rain',
          description: 'light rain',
          icon: '10d'
        }
      ],
      clouds: 100,
      pop: 1,
      rain: 6.48,
      uvi: 0.36
    },
    {
      dt: 1727418600,
      sunrise: 1727398458,
      sunset: 1727441802,
      moonrise: 1727381520,
      moonset: 1727430480,
      moon_phase: 0.83,
      summary: 'There will be rain until morning, then partly cloudy',
      temp: {
        day: 24.41,
        min: 21.36,
        max: 24.41,
        night: 21.36,
        eve: 22.91,
        morn: 21.57
      },
      feels_like: {
        day: 25,
        night: 21.98,
        eve: 23.5,
        morn: 22.18
      },
      pressure: 1008,
      humidity: 80,
      dew_point: 20.33,
      wind_speed: 4.39,
      wind_deg: 247,
      wind_gust: 9.26,
      weather: [
        {
          id: 500,
          main: 'Rain',
          description: 'light rain',
          icon: '10d'
        }
      ],
      clouds: 99,
      pop: 0.67,
      rain: 0.14,
      uvi: 4.25
    },
    {
      dt: 1727505000,
      sunrise: 1727484868,
      sunset: 1727528149,
      moonrise: 1727471220,
      moonset: 1727519280,
      moon_phase: 0.86,
      summary: 'There will be partly cloudy today',
      temp: {
        day: 27.59,
        min: 20.89,
        max: 28.17,
        night: 21.9,
        eve: 25.73,
        morn: 20.89
      },
      feels_like: {
        day: 29.67,
        night: 22.6,
        eve: 26.4,
        morn: 21.52
      },
      pressure: 1009,
      humidity: 68,
      dew_point: 20.86,
      wind_speed: 5.96,
      wind_deg: 253,
      wind_gust: 6.93,
      weather: [
        {
          id: 803,
          main: 'Clouds',
          description: 'broken clouds',
          icon: '04d'
        }
      ],
      clouds: 84,
      pop: 0.17,
      uvi: 5
    },
    {
      dt: 1727591400,
      sunrise: 1727571278,
      sunset: 1727614497,
      moonrise: 1727560800,
      moonset: 1727607840,
      moon_phase: 0.89,
      summary: 'Expect a day of partly cloudy with rain',
      temp: {
        day: 27.86,
        min: 21.22,
        max: 28.5,
        night: 22.55,
        eve: 26.2,
        morn: 21.22
      },
      feels_like: {
        day: 30.15,
        night: 23.32,
        eve: 26.2,
        morn: 21.85
      },
      pressure: 1010,
      humidity: 68,
      dew_point: 21.04,
      wind_speed: 3.56,
      wind_deg: 269,
      wind_gust: 4.73,
      weather: [
        {
          id: 500,
          main: 'Rain',
          description: 'light rain',
          icon: '10d'
        }
      ],
      clouds: 96,
      pop: 1,
      rain: 1.53,
      uvi: 5
    },
    {
      dt: 1727677800,
      sunrise: 1727657689,
      sunset: 1727700846,
      moonrise: 1727650200,
      moonset: 1727696220,
      moon_phase: 0.92,
      summary: 'Expect a day of partly cloudy with rain',
      temp: {
        day: 27.51,
        min: 21.66,
        max: 27.66,
        night: 23.38,
        eve: 24.8,
        morn: 21.66
      },
      feels_like: {
        day: 29.43,
        night: 24.2,
        eve: 25.58,
        morn: 22.31
      },
      pressure: 1010,
      humidity: 67,
      dew_point: 20.6,
      wind_speed: 3.67,
      wind_deg: 296,
      wind_gust: 4.05,
      weather: [
        {
          id: 500,
          main: 'Rain',
          description: 'light rain',
          icon: '10d'
        }
      ],
      clouds: 99,
      pop: 1,
      rain: 5.16,
      uvi: 5
    }
  ]
}
const farms = {
  selectedFarmId: "fm562a4b13",
  selectedFarmWeather: {
    current: null,
    forecast: {
      threeHourly: null,
      daily: null,
    },
  },
};

jest.mock("react-apexcharts", () =>
  jest.fn(() => {
    return null;
  })
);
jest.mock("apexcharts", () => ({
  exec: jest.fn(() => {
    return new Promise((resolve) => {
      resolve("uri");
    });
  }),
}));

describe("Current weather", () => {
  let store: any;
  let consoleErrorMock: any;
  let consoleWarnMock: any;
  beforeAll(() => {
    consoleErrorMock = jest.spyOn(console, "error").mockImplementation(() => {
      return
    });
    consoleWarnMock = jest.spyOn(console, "warn").mockImplementation(() => {
      return;
    });
  });

  afterAll(() => {
    consoleErrorMock.mockRestore();
    consoleWarnMock.mockRestore();
  });
  beforeEach(() => {
    store = setupDefaultStore({
      farms: { ...farms },
    });
  });

  test("should give loader", () => {
    store = setupDefaultStore({
      farms: { ...farms },
      requesting: {
        [FarmActions.GET_FARM_CURRENT_WEATHER]: true,
      },
    });
    renderWithProvider(<CurrentWeather />, { store });
    expect(screen.getByTestId("loader")).toBeInTheDocument();
  });

  test("should give error", () => {
    store = setupDefaultStore({
      farms: { ...farms },
      error: {
        [FarmActions.GET_FARM_CURRENT_WEATHER_FINISHED]: {
          errors: [
            {
              error: "Undefined",
              message: "Unauthorized",
              type: "error",
              location: "",
            },
          ],
          exception: "UnauthorizedException",
          path: "/v2/inventories",
          code: 401,
          timestamp: 1719331473887,
          actionType: "GET_FARM_CURRENT_WEATHER_FINISHED",
        },
      },
    });
    renderWithProvider(<CurrentWeather />, { store });
    expect(screen.getByText("Unauthorized")).toBeInTheDocument();
  });

  test("should call current weather on render", () => {
    store = setupDefaultStore({
      farms: { ...farms },
    });
    renderWithProvider(<CurrentWeather />, { store });
    expect(store.dispatch).toHaveBeenCalledWith(FarmActions.getCurretFarmWeather("fm562a4b13"));
  });

  test("should render weather details", () => {
    store = setupDefaultStore({
      farms: {
        selectedFarmId: "fm562a4b13",
        selectedFarmWeather: {
          current: currentWeather,
          forecast: {
            threeHourly: threeHourly,
            daily: null,
          },
        },
      },
    });
    renderWithProvider(<CurrentWeather />, { store });
    expect(screen.getByText("Pune")).toBeInTheDocument();
    expect(screen.getAllByText("28.94C")[0]).toBeInTheDocument();
    expect(screen.getByText("overcast clouds")).toBeInTheDocument();

  });

});


describe("Weather forecast", () => {
  let store: any;
  let consoleErrorMock: any;
  let consoleWarnMock: any;
  beforeAll(() => {
    consoleErrorMock = jest.spyOn(console, "error").mockImplementation(() => {
      return;
    });
    consoleWarnMock = jest.spyOn(console, "warn").mockImplementation(() => {
      return;
    });
  });

  afterAll(() => {
    consoleErrorMock.mockRestore();
    consoleWarnMock.mockRestore();
  });
  beforeEach(() => {
    store = setupDefaultStore({
      farms: { ...farms },
    });
  });

  test("should call waehter forecast on see forecast click", async() => {
    store = setupDefaultStore({
      farms: {
        selectedFarmId: "fm562a4b13",
        selectedFarmWeather: {
          current: currentWeather,
          forecast: {
            threeHourly: threeHourly,
            daily: null,
          },
        },
      },
    });
    renderWithProvider(<Weather />, { store })
    const button = screen.getByTestId("forecast-button");
    await userEvent.click(button);
    expect(store.dispatch).toHaveBeenCalledWith(FarmActions.getFarmDailyForecast("fm562a4b13"));
  });

  test("should give loader", async() => {
    store = setupDefaultStore({
      farms: { ...farms },
      requesting: {
        [FarmActions.GET_FARM_DAILY_FORECAST]: true,
      },
    });
    renderWithProvider(<Weather />, { store });
    const button = screen.getByTestId("forecast-button");
    await userEvent.click(button);
    expect(screen.getByTestId("loader")).toBeInTheDocument();
  });

  test("should give error", async() => {
    store = setupDefaultStore({
      farms: {
        selectedFarmId: "fm562a4b13",
        selectedFarmWeather: {
          current: currentWeather,
          forecast: {
            threeHourly: threeHourly,
            daily: null,
          },
        },
      },
      error: {
        [FarmActions.GET_FARM_DAILY_FORECAST_FINISHED]: {
          errors: [
            {
              error: "Undefined",
              message: "Unauthorized",
              type: "error",
              location: "",
            },
          ],
          exception: "UnauthorizedException",
          path: "/v2/inventories",
          code: 401,
          timestamp: 1719331473887,
          actionType: "GET_FARM_CURRENT_WEATHER_FINISHED",
        },
      },
    });
    renderWithProvider(<Weather />, { store });
    const button = screen.getByTestId("forecast-button");
    await userEvent.click(button);
    expect(screen.getByText("Unauthorized")).toBeInTheDocument();
  });

  test("should render weather Forecasts", async() => {
    store = setupDefaultStore({
      farms: {
        selectedFarmId: "fm562a4b13",
        selectedFarmWeather: {
          current: currentWeather,
          forecast: {
            threeHourly: threeHourly,
            daily: dailyForecast,
          },
        },
      },
    });
    renderWithProvider(<Forecast isOpen={true} />, { store });
    expect(screen.getAllByText("Monday")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Tuesday")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Wednesday")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Thursday")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Friday")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Saturday")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Sunday")[0]).toBeInTheDocument
  });
});