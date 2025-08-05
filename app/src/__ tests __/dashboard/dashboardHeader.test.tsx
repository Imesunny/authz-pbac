/* eslint-disable @typescript-eslint/no-explicit-any */
import DashboardHeader from "@/pages/dashboard/dashboardHeader";
import { setupDefaultStore } from "../utils/setupTests";
import { renderWithProvider } from "../utils/testUtils";
import { getTranslation } from "@/translation/i18n";
import { fireEvent, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import DashboardActions from "@/redux/dashboard/action";
import routePaths from "@/config/routePaths";
import userEvent from "@testing-library/user-event";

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
            {
              polyhouseId: "pl4e662643",
              name: "Polyhouse 2",
              structureExpectedLife: 5,
              plasticExpectedLife: 5,
              zones: [
                {
                  name: "zone1",
                  zoneId: "zneb9d84e2",
                  systemType: "Dutch bucket system",
                  area: 200,
                  growingArea: {
                    wateringType: "Automatic",
                    wateringSchedule: "76",
                    area: 200,
                    rowCount: 80,
                    plantCountPerRow: 20,
                    plantSpacing: 1,
                    rowSpacing: 1,
                  },
                  createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  createdDate: "2024-11-07T04:51:57.319Z",
                  updatedDate: "2024-11-07T04:51:57.319Z",
                },
                {
                  name: "Zone 2",
                  zoneId: "zneefacce2",
                  systemType: "NFT system",
                  area: 300,
                  growingArea: {
                    wateringType: "Automatic",
                    wateringSchedule: "65",
                    area: 300,
                    rowCount: 678,
                    plantCountPerRow: 76,
                    plantSpacing: 67,
                    rowSpacing: 67,
                  },
                  createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  createdDate: "2024-11-07T04:51:57.319Z",
                  updatedDate: "2024-11-07T04:51:57.319Z",
                },
              ],
              nurseries: [
                {
                  nurseryId: "nu673b3b13",
                  name: "Nursery 1",
                  type: "Open (no humidity control)",
                  wateringType: "Manual",
                  wateringSchedule: "76",
                  germinationType: "Tray with coco peat",
                  area: 400,
                  seedCount: 76,
                  germinationArea: 400,
                  createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
                  createdDate: "2024-11-07T04:51:57.319Z",
                  updatedDate: "2024-11-07T04:51:57.319Z",
                },
              ],
              createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
              updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
              createdDate: "2024-11-07T04:51:57.319Z",
              updatedDate: "2024-11-07T04:51:57.319Z",
            },
            {
              polyhouseId: "plc068671d",
              name: "Polyhouse 3",
              structureExpectedLife: 5,
              plasticExpectedLife: 5,
              zones: [],
              nurseries: [],
              createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
              updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
              createdDate: "2024-11-07T05:20:19.357Z",
              updatedDate: "2024-11-07T05:20:19.357Z",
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
    pl4e662643: [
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
      {
        id: "672c49f928b9eb8fb42be906",
        sensorId: "sn7a21246f",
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
        createdDate: "2024-11-07T05:02:49.247Z",
        updatedDate: "2024-11-07T05:02:49.247Z",
        parameters: [
          {
            parameterId: "pmacc2e77b",
            uiLabel: "Temperature",
            visiblity: "USER",
            description: "inside polyhouse",
            defaultValue: "24",
            minValue: "0",
            maxValue: "100",
            currentValue: "23",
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
      {
        id: "672c4aa328b9eb8fb42be909",
        sensorId: "snabd6cbc1",
        deviceId: "dv11ceb3be",
        sensorComponent: "Humidity",
        version: "1.0.0",
        iotDeviceVersion: "1.0.0",
        provider: "growloc",
        category: "Humidity",
        zoneId: "pl4e662643",
        organisationId: "or02de7ab8",
        createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        createdDate: "2024-11-07T05:05:39.571Z",
        updatedDate: "2024-11-07T05:05:39.571Z",
        parameters: [
          {
            parameterId: "pm9c4c51f8",
            uiLabel: "Humidity",
            visiblity: "USER",
            description: "outside polyhouse",
            defaultValue: "40",
            minValue: "10",
            maxValue: "100",
            currentValue: "40",
            setting: null,
            isWriteable: true,
            isSchedule: false,
            scheduleCount: null,
            maxSchedule: null,
            schedule: null,
            isGraph: true,
            unit: "Percentage",
            readDataType: "float",
            writeDataType: "float",
          },
        ],
      },
      {
        id: "672c4a7a28b9eb8fb42be908",
        sensorId: "sndb81c179",
        deviceId: "dv11ceb3be",
        sensorComponent: "Humidity",
        version: "1.0.0",
        iotDeviceVersion: "1.0.0",
        provider: "growloc",
        category: "Humidity",
        zoneId: "pl4e662643",
        organisationId: "or02de7ab8",
        createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        createdDate: "2024-11-07T05:04:58.033Z",
        updatedDate: "2024-11-07T05:04:58.033Z",
        parameters: [
          {
            parameterId: "pm92d10c10",
            uiLabel: "Humidity",
            visiblity: "USER",
            description: "inside polyhouse",
            defaultValue: "40",
            minValue: "10",
            maxValue: "100",
            currentValue: "36",
            setting: null,
            isWriteable: true,
            isSchedule: false,
            scheduleCount: null,
            maxSchedule: null,
            schedule: null,
            isGraph: true,
            unit: "Percentage",
            readDataType: "float",
            writeDataType: "float",
          },
        ],
      },
      {
        id: "672c47c528b9eb8fb42be905",
        sensorId: "sna2daf0d0",
        deviceId: "dv11ceb3be",
        sensorComponent: "CO2",
        version: "1.0.0",
        iotDeviceVersion: "1.0.0",
        provider: "growloc",
        category: "CO2",
        zoneId: "pl4e662643",
        organisationId: "or02de7ab8",
        createdBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        updatedBy: "71b3fdfa-f011-70b6-85da-a86763c7290a",
        createdDate: "2024-11-07T04:53:25.722Z",
        updatedDate: "2024-11-07T04:53:25.722Z",
        parameters: [
          {
            parameterId: "pm52b6d280",
            uiLabel: "CO2",
            visiblity: "USER",
            description: "inside polyhouse",
            defaultValue: "600",
            minValue: "0",
            maxValue: "2000",
            currentValue: "600",
            setting: null,
            isWriteable: true,
            isSchedule: false,
            scheduleCount: null,
            maxSchedule: null,
            schedule: null,
            isGraph: true,
            unit: "PPM",
            readDataType: "integer",
            writeDataType: "integer",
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

describe("Dashboard header", () => {
  let store: any;

  beforeEach(() => {
    store = setupDefaultStore();
  });

  test("should render the component with all dashboard cards", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<DashboardHeader />, { store });

    expect(
      screen.getByText(getTranslation("global.polyhouses"))
    ).toBeInTheDocument();

    expect(
      screen.getByText(getTranslation("global.reservoirs"))
    ).toBeInTheDocument();
    expect(
      screen.getByText(getTranslation("global.zones"))
    ).toBeInTheDocument();
    expect(
      screen.getByText(getTranslation("global.nurseries"))
    ).toBeInTheDocument();
    expect(
      screen.getByText(getTranslation("dashboard.availableInventory"))
    ).toBeInTheDocument();
    expect(
      screen.getByText(getTranslation("dashboard.alarms"))
    ).toBeInTheDocument();
    expect(
      screen.getByText(getTranslation("dashboard.overdueTasks"))
    ).toBeInTheDocument();
    expect(
      screen.getByText(getTranslation("dashboard.farmUtilization"))
    ).toBeInTheDocument();
  });

  test("renders farmMetrics value correctly in each card", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<DashboardHeader />, { store });
    expect(screen.getByText("3")).toBeInTheDocument(); // polyhouses
    expect(screen.getByText("2")).toBeInTheDocument(); // reservoirs
    expect(screen.getByText("4")).toBeInTheDocument(); // zones
    expect(screen.getByText("1")).toBeInTheDocument(); // nurseries
    expect(screen.getByText("0 %")).toBeInTheDocument(); // availableInventory
    expect(screen.getByText("5")).toBeInTheDocument(); // alarms
    expect(screen.getByText("0")).toBeInTheDocument(); // overdueTasks
    expect(screen.getByText("52.00 %")).toBeInTheDocument(); // farmUtilization
  });

  test("displays loading spinner when loading is true", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
      requesting: {
        [DashboardActions.REQUEST_FARM_METRICS]: true,
      },
    });
    renderWithProvider(<DashboardHeader />, { store });

    const loader = screen.getByRole("img", { name: "loading" });
    expect(loader).toBeInTheDocument();
    expect(loader).toHaveClass("anticon-loading");
  });

  test("calls handleOnClick and navigates when a dashboard card with URL is clicked", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<DashboardHeader />, { store });

    const polyhouseCard = screen.getByText(getTranslation("global.polyhouses"));
    fireEvent.click(polyhouseCard);
    expect(mockNavigate).toHaveBeenCalledWith(routePaths.polyhouse);
  });

  test("should display error on DashboardHeader", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
      error: {
        [DashboardActions.REQUEST_FARM_METRICS_FINISHED]: {
          errors: [{ message: "Error occurred" }],
        },
      },
    });

    renderWithProvider(<DashboardHeader />, { store });
    expect(screen.getByText("Error occurred")).toBeInTheDocument();
  });

  test("does not render dashboard cards when farmMetrics is null", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard, farmMetrics: null },
    });

    renderWithProvider(<DashboardHeader />, { store });
    expect(
      screen.queryByText(getTranslation("global.polyhouses"))
    ).not.toBeInTheDocument();
  });

  test("does not call handleOnClick when a dashboard card without URL is clicked", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      dashboard: { ...dummyDashboard },
    });

    renderWithProvider(<DashboardHeader />, { store });
    const alarmsCard = screen.getByText(getTranslation("dashboard.alarms"));
    userEvent.click(alarmsCard);
    expect(store.getActions()).not.toContainEqual(
      expect.objectContaining({
        type: "NAVIGATE",
      })
    );
  });
});
