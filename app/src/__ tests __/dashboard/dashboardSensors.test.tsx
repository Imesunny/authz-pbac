/* eslint-disable @typescript-eslint/no-explicit-any */
import { setupDefaultStore } from "../utils/setupTests";
import { renderWithProvider } from "../utils/testUtils";
import { screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import DashboardPolyhouse from "@/pages/dashboard/polyhouseDetails";
import DashboardActions from "@/redux/dashboard/action";
import DashboardPolyhouseCard from "@/pages/dashboard/polyhouseDetails/dashboardPolyhouseCard";
import DashboardSensorCard from "@/pages/dashboard/polyhouseDetails/dashboardSensorCard";
import { getTranslation } from "@/translation/i18n";

const dummyFarms = {
  farms: {
    entities: {
      farms: {
        fm3f13a223: {
          farmId: "fm3f13a223",
          id: "672b10284781dd4999043a92",
          organisationId: "or02de7ab8",
          name: "dashboard farm",
          area: 5000,
          cultivableArea: 5000,
          location: {
            address:
              "PX7P+3G4 Shanti nagar, Gulzarpura, Old City, Akola, Maharashtra 444002, India",
            lat: 20.7126233,
            long: 76.9863914,
          },
          polyhouses: [
            {
              polyhouseId: "pl62f0e7e5",
              name: "polyhouse 1",
              structureExpectedLife: 10,
              plasticExpectedLife: 10,
              zones: [
                {
                  name: "zone1",
                  zoneId: "zn147daf1d",
                  systemType: "Deep water culture system",
                  area: 200,
                  growingArea: {
                    wateringType: "Automatic",
                    wateringSchedule: "847",
                    area: 200,
                    rowCount: 5,
                    plantCountPerRow: 12,
                    plantSpacing: 3,
                    rowSpacing: 3,
                  },
                  createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  createdDate: "2024-11-07T04:13:57.279Z",
                  updatedDate: "2024-11-07T04:13:57.279Z",
                },
                {
                  name: "zone2",
                  zoneId: "znc868c954",
                  systemType: "Vertistack system",
                  area: 500,
                  growingArea: {
                    wateringType: "Automatic",
                    wateringSchedule: "tryu",
                    area: 500,
                    rowCount: 23,
                    plantCountPerRow: 40,
                    plantSpacing: 2,
                    rowSpacing: 2,
                  },
                  createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  createdDate: "2024-11-07T04:13:57.279Z",
                  updatedDate: "2024-11-07T04:13:57.279Z",
                },
              ],
              nurseries: [
                {
                  nurseryId: "nue0872e45",
                  name: "Nursery 1",
                  type: "Closed dome (humidity control)",
                  wateringType: "Automatic",
                  wateringSchedule: "23",
                  germinationType: "Tray with coco peat",
                  area: 300,
                  seedCount: 300,
                  germinationArea: 300,
                  createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  createdDate: "2024-11-07T04:13:57.279Z",
                  updatedDate: "2024-11-07T04:13:57.279Z",
                },
                {
                  nurseryId: "nuea7f5f03",
                  name: "Nursery 2",
                  type: "Open (no humidity control)",
                  wateringType: "Automatic",
                  wateringSchedule: "34",
                  germinationType: "Oasis cubies",
                  area: 700,
                  seedCount: 400,
                  germinationArea: 700,
                  createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  createdDate: "2024-11-07T04:13:57.280Z",
                  updatedDate: "2024-11-07T04:13:57.280Z",
                },
              ],
              createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
              updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
              createdDate: "2024-11-07T04:13:57.279Z",
              updatedDate: "2024-11-07T04:13:57.279Z",
            },
          ],
          reservoirs: [],
          nutrient: {
            type: "2 part mix",
            dilutionRatio: {
              numerator: 2,
              denominator: 3,
            },
          },
          device: {
            deviceId: "dv11ceb3be",
            name: "System generated device",
            description: "System generated default device for manual entry",
            status: null,
            lastPingPacketReceived: null,
            state: "DRAFT",
          },
          state: "DRAFT",
          createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
          updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
          createdDate: "2024-11-06T06:43:52.559Z",
          updatedDate: "2024-11-07T04:30:33.478Z",
        },
      },
    },
    result: ["fm3f13a223"],
  },
  selectedFarmId: "fm3f13a223",
};

const dummyDashboard = {
  polyhouseSensors: {
    pl62f0e7e5: [
      {
        id: "672c4a2e28b9eb8fb42be907",
        sensorId: "snf28318d0",
        deviceId: "dv11ceb3be",
        sensorComponent: "Temperature",
        version: "1.0.0",
        iotDeviceVersion: "1.0.0",
        provider: "growloc",
        category: "Temperature",
        zoneId: "pl4e662643",
        organisationId: "or02de7ab8",
        createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        createdDate: "2024-11-07T05:03:42.516Z",
        updatedDate: "2024-11-07T05:03:42.516Z",
        parameters: [
          {
            parameterId: "pm8c9f4956",
            uiLabel: "Temperature",
            visiblity: "USER",
            description: "outside polyhouse",
            defaultValue: "24",
            minValue: "0",
            maxValue: "100",
            currentValue: "35",
            setting: null,
            isWriteable: true,
            isSchedule: false,
            scheduleCount: null,
            maxSchedule: null,
            schedule: null,
            isGraph: true,
            unit: "Celcius",
            readDataType: "integer",
            writeDataType: "integer",
          },
        ],
      },
    ],
    zn147daf1d: [
      {
        id: "672c441b28b9eb8fb42be901",
        sensorId: "sn7d47afd2",
        deviceId: "dv11ceb3be",
        sensorComponent: "EC",
        version: "1.0.0",
        iotDeviceVersion: "1.0.0",
        provider: "growloc",
        category: "EC",
        zoneId: "zn147daf1d",
        organisationId: "or1258e98b",
        createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        createdDate: "2024-11-07T04:37:47.093Z",
        updatedDate: "2024-11-07T04:37:47.093Z",
        parameters: [
          {
            parameterId: "pm0ef98451",
            uiLabel: "EC",
            visiblity: "USER",
            description: "inside zone 1",
            defaultValue: "5",
            minValue: "0",
            maxValue: "10",
            currentValue: "1.2",
            setting: null,
            isWriteable: true,
            isSchedule: false,
            scheduleCount: null,
            maxSchedule: null,
            schedule: null,
            isGraph: true,
            unit: null,
            readDataType: "float",
            writeDataType: "float",
          },
        ],
      },
    ],
    nuea7f5f03: [
      {
        id: "672c441b28b9eb8fb42be901",
        sensorId: "sn7d47afd2",
        deviceId: "dv11ceb3be",
        sensorComponent: "EC",
        version: "1.0.0",
        iotDeviceVersion: "1.0.0",
        provider: "growloc",
        category: "EC",
        zoneId: "zn147daf1d",
        organisationId: "or1258e98b",
        createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        createdDate: "2024-11-07T04:37:47.093Z",
        updatedDate: "2024-11-07T04:37:47.093Z",
        parameters: [
          {
            parameterId: "pm0ef98451",
            uiLabel: "EC7",
            visiblity: "USER",
            description: "inside zone 1",
            defaultValue: "5",
            minValue: "0",
            maxValue: "10",
            currentValue: "1.2",
            setting: null,
            isWriteable: true,
            isSchedule: false,
            scheduleCount: null,
            maxSchedule: null,
            schedule: null,
            isGraph: true,
            unit: null,
            readDataType: "float",
            writeDataType: "float",
          },
        ],
      },
    ],
  },

  farmMetrics: {
    polyhouses: 3,
    reservoirs: 2,
    nurseries: 1,
    zones: 4,
    farmUtilization: "52.00 %",
    availableInventory: "0 %",
    overdueTasks: 0,
    alarms: 5,
  },
};

const dummyPolyhouse = {
  polyhouseId: "pl62f0e7e5",
  name: "polyhouse 1",
  structureExpectedLife: 10,
  plasticExpectedLife: 10,
  contorls: [],
  zones: [
    {
      name: "zone1",
      zoneId: "zn147daf1d",
      systemType: "Deep water culture system",
      area: 200,
      growingArea: {
        wateringType: "Automatic",
        wateringSchedule: "847",
        area: 200,
        rowCount: 5,
        plantCountPerRow: 12,
        plantSpacing: 3,
        rowSpacing: 3,
      },
      createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
      updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
      createdDate: "2024-11-07T04:13:57.279Z",
      updatedDate: "2024-11-07T04:13:57.279Z",
    },
    {
      name: "zone2",
      zoneId: "znc868c954",
      systemType: "Vertistack system",
      area: 500,
      growingArea: {
        wateringType: "Automatic",
        wateringSchedule: "tryu",
        area: 500,
        rowCount: 23,
        plantCountPerRow: 40,
        plantSpacing: 2,
        rowSpacing: 2,
      },
      createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
      updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
      createdDate: "2024-11-07T04:13:57.279Z",
      updatedDate: "2024-11-07T04:13:57.279Z",
    },
  ],
  nurseries: [
    {
      nurseryId: "nue0872e45",
      name: "Nursery 1",
      type: "Closed dome (humidity control)",
      wateringType: "Automatic",
      wateringSchedule: "23",
      germinationType: "Tray with coco peat",
      area: 300,
      seedCount: 300,
      germinationArea: 300,
      createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
      updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
      createdDate: "2024-11-07T04:13:57.279Z",
      updatedDate: "2024-11-07T04:13:57.279Z",
    },
    {
      nurseryId: "nuea7f5f03",
      name: "Nursery 2",
      type: "Open (no humidity control)",
      wateringType: "Automatic",
      wateringSchedule: "34",
      germinationType: "Oasis cubies",
      area: 700,
      seedCount: 400,
      germinationArea: 700,
      createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
      updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
      createdDate: "2024-11-07T04:13:57.280Z",
      updatedDate: "2024-11-07T04:13:57.280Z",
    },
  ],
  createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
  updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
  createdDate: "2024-11-07T04:13:57.279Z",
  updatedDate: "2024-11-07T04:13:57.279Z",
};

jest.mock("swiper/react", () => ({
  Swiper: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  SwiperSlide: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));
// import "swiper/css";
// import "swiper/css/navigation";
jest.mock("swiper/css", () => {});
jest.mock("swiper/css/navigation", () => {});
jest.mock("swiper/modules", () => ({
  Navigation: {},
  Autoplay: {},
}));

jest.mock("@/utilities/toast", () => ({
  errorToast: jest.fn(),
}));

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => jest.fn(),
}));

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("Dashboard Polyhouse", () => {
  let store: any;

  beforeEach(() => {
    store = setupDefaultStore();
  });

  test("should render the component without crashing", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<DashboardPolyhouse />, { store });

    expect(screen.getByText("polyhouse 1")).toBeInTheDocument();
  });

  test("should display error message when there is an error", () => {
    store = setupDefaultStore({
      error: {
        [DashboardActions.REQUEST_POLYHOUSE_SENSORS_FINISHED]: {
          errors: [{ message: "Error occurred" }],
        },
      },
    });

    renderWithProvider(<DashboardPolyhouse />, { store });
    expect(screen.getByText("Error occurred")).toBeInTheDocument();
  });
});

describe("DashboardPolyhouseCard Component", () => {
  let store: any;

  beforeEach(() => {
    store = setupDefaultStore();
  });

  test("should render polyhouse title correctly", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(
      <DashboardPolyhouseCard polyhouse={dummyPolyhouse as any} />,
      {
        store,
      }
    );
    expect(screen.getByText("polyhouse 1")).toBeInTheDocument();
  });

  test("should display sensor entities in Swiper slides", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(
      <DashboardPolyhouseCard polyhouse={dummyPolyhouse as any} />,
      {
        store,
      }
    );
    const swiperSlides = screen.getAllByTestId("swiper");
    expect(swiperSlides.length).toBe(3);
  });

  test("should show only active sensor entities in Swiper", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(
      <DashboardPolyhouseCard polyhouse={dummyPolyhouse as any} />,
      {
        store,
      }
    );
    expect(screen.getByText("zone1")).toBeInTheDocument();
    expect(screen.queryByText("zone2")).not.toBeInTheDocument();
  });
});

describe("DashboardSensorCard Component", () => {
  let store: any;

  beforeEach(() => {
    store = setupDefaultStore({});
  });

  test("should render sensor title correctly", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(
      <DashboardSensorCard id="zn147daf1d" title="zone1" polyhouseId="" />,
      {
        store,
      }
    );

    expect(screen.getByText("zone1")).toBeInTheDocument();
  });

  test("should display sensor data with correct unit", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(
      <DashboardSensorCard id="pl62f0e7e5" title="polyhouse1" polyhouseId="" />,
      {
        store,
      }
    );

    const { currentValue, uiLabel } =
      dummyDashboard.polyhouseSensors["pl62f0e7e5"][0].parameters[0];
    const sensorValue = screen.getByText(currentValue);
    expect(sensorValue).toBeInTheDocument();

    const sensorName = screen.getByText(`${uiLabel} 1`);
    expect(sensorName).toBeInTheDocument();
  });

  test("should display 'No Data' message when no sensor data available", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(
      <DashboardSensorCard id="invalidId" title="polyhouse1" polyhouseId="" />,
      {
        store,
      }
    );
    expect(
      screen.getByText(getTranslation("global.noData"))
    ).toBeInTheDocument();
  });

  test("should render the correct tag based on the ID type", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(
      <DashboardSensorCard
        id="pl62f0e7e5"
        title="Polyhouse Sensor"
        polyhouseId=""
      />,
      { store }
    );
    expect(
      screen.getByText(getTranslation("global.polyhouse"))
    ).toBeInTheDocument();

    renderWithProvider(
      <DashboardSensorCard
        id="zn147daf1d"
        title="Zone Sensor"
        polyhouseId=""
      />,
      {
        store,
      }
    );
    expect(screen.getByText(getTranslation("global.zone"))).toBeInTheDocument();

    renderWithProvider(
      <DashboardSensorCard
        id="nuea7f5f03"
        title="Nursery Sensor"
        polyhouseId=""
      />,
      { store }
    );
    expect(
      screen.getByText(getTranslation("global.nursery"))
    ).toBeInTheDocument();
  });
});
