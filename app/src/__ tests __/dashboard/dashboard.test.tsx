/* eslint-disable @typescript-eslint/no-explicit-any */
import { fireEvent, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { setupDefaultStore } from "../utils/setupTests";
import { renderWithProvider } from "../utils/testUtils";
import { getTranslation } from "@/translation/i18n";

import MortalityRate from "@/pages/dashboard/mortalityRate";
import DashboardActions from "@/redux/dashboard/action";
import HarvestedBreakup from "@/pages/dashboard/harvestedBreakup";
import TasksGraph from "@/pages/dashboard/tasks";
import BatchesGraph from "@/pages/dashboard/batches";
import Dashboard from "@/pages/dashboard";

const dummyFarms = {
  farms: {
    entities: {
      farms: {
        fm0a0a202e: {
          farmId: "fm0a0a202e",
          id: "66878dcb5425d1f42b665087",
          organisationId: "or63bcc3a4",
          name: "Pune Farm",
          area: 3489,
          cultivableArea: 3469,
          location: {
            address: "Pune",
            lat: 1.24,
            long: 1.24,
          },
          polyhouses: [
            {
              polyhouseId: "ple678ea55",
              name: "WeBee Agritech",
              structureExpectedLife: 6,
              plasticExpectedLife: 3,
              zones: [
                {
                  name: "Test Zone",
                  zoneId: "zn8d384562",
                  systemType: "Trough system ",
                  area: 120,
                  growingArea: {
                    wateringType: "Manual",
                    wateringSchedule: "watering",
                    area: 120,
                    rowCount: 100,
                    plantCountPerRow: 10,
                    plantSpacing: 10,
                    rowSpacing: 20,
                  },
                  createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  createdDate: "2024-09-03T06:14:27.999Z",
                  updatedDate: "2024-09-03T06:14:27.999Z",
                },
              ],
              nurseries: [
                {
                  nurseryId: "nu975f7d63",
                  name: "Test nursery",
                  type: "Open (no humidity control)",
                  wateringType: "Manual",
                  wateringSchedule: "watering",
                  germinationType: "Tray with coco peat",
                  area: 200,
                  seedCount: 10,
                  germinationArea: 20,
                  createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  createdDate: "2024-09-03T07:25:17.865Z",
                  updatedDate: "2024-09-03T07:25:17.865Z",
                },
              ],
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-08-01T12:10:09.590Z",
              updatedDate: "2024-09-11T04:55:18.670Z",
            },
            {
              polyhouseId: "pl59121bd3",
              name: "Kusale Hydrophonic Farms",
              structureExpectedLife: 7,
              plasticExpectedLife: 3,
              zones: [],
              nurseries: [],
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-08-01T12:12:02.163Z",
              updatedDate: "2024-08-01T12:12:02.163Z",
            },
            {
              polyhouseId: "ple11ad963",
              name: "dummy polyhouse 12456",
              structureExpectedLife: 6,
              plasticExpectedLife: 2,
              zones: [
                {
                  name: "zone1",
                  zoneId: "zn41f063fb",
                  systemType: "NFT system",
                  area: 678,
                  growingArea: {
                    wateringType: "Manual",
                    wateringSchedule: "y87y",
                    area: 78,
                    rowCount: 8789,
                    plantCountPerRow: 7,
                    plantSpacing: 7,
                    rowSpacing: 78,
                  },
                  createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  createdDate: "2024-08-05T06:30:50.251Z",
                  updatedDate: "2024-09-13T06:07:08.278Z",
                },
                {
                  name: "lskdncls",
                  zoneId: "zndd584f78",
                  systemType: "NFT system",
                  area: 8768,
                  growingArea: {
                    wateringType: "Automatic",
                    wateringSchedule: "8768",
                    area: 76,
                    rowCount: 75,
                    plantCountPerRow: 7,
                    plantSpacing: 755,
                    rowSpacing: 7655,
                  },
                  createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  createdDate: "2024-08-29T06:51:01.943Z",
                  updatedDate: "2024-08-29T06:51:01.943Z",
                },
              ],
              nurseries: [
                {
                  nurseryId: "nub4cde909",
                  name: "Nursery 12",
                  type: "Open (no humidity control)",
                  wateringType: "Manual",
                  wateringSchedule: "787",
                  germinationType: "Tray with coco peat",
                  area: 78,
                  seedCount: 7,
                  germinationArea: 7,
                  createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  createdDate: "2024-08-05T06:30:50.251Z",
                  updatedDate: "2024-09-13T05:02:00.737Z",
                },
                {
                  nurseryId: "nuf1b7913d",
                  name: "74687",
                  type: "Open (no humidity control)",
                  wateringType: "Manual",
                  wateringSchedule: "778",
                  germinationType: "Tray with coco peat",
                  area: 76,
                  seedCount: 876,
                  germinationArea: 768,
                  createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  createdDate: "2024-08-08T09:27:27.139Z",
                  updatedDate: "2024-09-13T06:08:04.578Z",
                },
              ],
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-08-05T06:30:50.251Z",
              updatedDate: "2024-09-13T05:52:42.534Z",
            },
            {
              polyhouseId: "pl2d1f2619",
              name: "hvg",
              structureExpectedLife: 89,
              plasticExpectedLife: 88,
              zones: [],
              nurseries: [],
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-08-12T10:50:55.964Z",
              updatedDate: "2024-08-12T10:50:55.964Z",
            },
            {
              polyhouseId: "pl81f0aeaf",
              name: "uerg",
              structureExpectedLife: 8768,
              plasticExpectedLife: 876,
              zones: [
                {
                  name: "hv",
                  zoneId: "zn2777657d",
                  systemType: "NFT system",
                  area: 765,
                  growingArea: {
                    wateringType: "Manual",
                    wateringSchedule: "56",
                    area: 756,
                    rowCount: 765,
                    plantCountPerRow: 56,
                    plantSpacing: 765,
                    rowSpacing: 765,
                  },
                  createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  createdDate: "2024-08-20T09:44:59.524Z",
                  updatedDate: "2024-08-20T09:44:59.524Z",
                },
              ],
              nurseries: [],
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-08-20T09:44:59.524Z",
              updatedDate: "2024-08-20T09:44:59.524Z",
            },
            {
              polyhouseId: "pld04cda29",
              name: "jdbckdsj",
              structureExpectedLife: 768,
              plasticExpectedLife: 876,
              zones: [],
              nurseries: [],
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-08-26T10:38:16.841Z",
              updatedDate: "2024-08-26T10:38:16.841Z",
            },
            {
              polyhouseId: "plbbc76b8c",
              name: "kfweh888888888888888888888888888888",
              structureExpectedLife: 878,
              plasticExpectedLife: 876,
              zones: [
                {
                  name: "ygjh",
                  zoneId: "zn2397e443",
                  systemType: "Trough system",
                  area: 576,
                  growingArea: {
                    wateringType: "Manual",
                    wateringSchedule: "657",
                    area: 7657,
                    rowCount: 757,
                    plantCountPerRow: 7657,
                    plantSpacing: 765,
                    rowSpacing: 7657,
                  },
                  createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
                  createdDate: "2024-08-28T13:15:03.418Z",
                  updatedDate: "2024-08-29T07:35:18.285Z",
                },
              ],
              nurseries: [],
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-08-28T13:15:03.418Z",
              updatedDate: "2024-09-13T10:51:40.504Z",
            },
          ],
          reservoirs: [
            {
              reservoirId: "re98742fc5",
              name: "Test Reservoir",
              reservoirCapacity: 16,
              nutrientWaterReservoirCapacity: 60,
              phReservoirCapacity: 40,
              stockNutrientSolutionCapacity: 80,
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-07-05T06:08:11.250Z",
              updatedDate: "2024-08-22T05:51:04.029Z",
            },
            {
              reservoirId: "reff664c15",
              name: "sbxjhbx",
              reservoirCapacity: 8,
              nutrientWaterReservoirCapacity: 87,
              phReservoirCapacity: 876,
              stockNutrientSolutionCapacity: 8763,
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-08-21T12:18:30.972Z",
              updatedDate: "2024-08-21T13:36:23.736Z",
            },
            {
              reservoirId: "re27d74630",
              name: "New Reservoir Test",
              reservoirCapacity: 50,
              nutrientWaterReservoirCapacity: 100,
              phReservoirCapacity: 40,
              stockNutrientSolutionCapacity: 200,
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-09-13T10:07:26.335Z",
              updatedDate: "2024-09-13T10:07:26.335Z",
            },
            {
              reservoirId: "re7dad8e65",
              name: "hry",
              reservoirCapacity: 87,
              nutrientWaterReservoirCapacity: 987,
              phReservoirCapacity: 987,
              stockNutrientSolutionCapacity: 987,
              createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
              createdDate: "2024-09-13T10:16:13.816Z",
              updatedDate: "2024-09-13T10:16:13.816Z",
            },
          ],
          nutrient: {
            type: "3 part mix",
            dilutionRatio: {
              numerator: 29,
              denominator: 1,
            },
          },
          device: null,
          state: "DRAFT",
          createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
          updatedBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
          createdDate: "2024-07-05T06:08:11.250Z",
          updatedDate: "2024-09-03T10:59:59.466Z",
        },
      },
    },
    result: ["fm0a0a202e"],
  },
  selectedFarmId: "fm0a0a202e",
};

const dummyDashboard = {
  harvestedBreakup: {
    chartOption: {
      type: "bar",
      isLegend: false,
    },
    timeline: {
      lastQuarter: "Q2",
      runningMonths: ["July", "August"],
    },
    graphData: [
      {
        name: "Baby Spinach",
        totalHarvest: 3,
        unit: "KG",
        data: [
          {
            name: "new ",
            harvest: 1,
            batches: [
              {
                batchName: "250-202407100507",
                harvest: 1,
              },
            ],
          },
          {
            name: "Vegetables lifecycle",
            harvest: 2,
            batches: [
              {
                batchName: "32-202407110607",
                harvest: 1,
              },
              {
                batchName: "32-202407110707",
                harvest: 1,
              },
            ],
          },
        ],
      },
      {
        name: "NPK",
        totalHarvest: 0,
        unit: "KG",
        data: [
          {
            name: "test 2",
            harvest: 0,
            batches: [],
          },
        ],
      },
    ],
  },
  batchHarvest: {
    chartOption: {
      type: "bar",
      isLegend: false,
    },
    timeline: {
      lastQuarter: "Q2",
      runningMonths: ["July", "August"],
    },
    graphData: [
      {
        name: "Baby Spinach",
        totalHarvest: 3,
        unit: "KG",
        data: [
          {
            name: "new ",
            harvest: 1,
            batches: [
              {
                batchName: "250-202407100507",
                harvest: 1,
              },
            ],
          },
          {
            name: "Vegetables lifecycle",
            harvest: 2,
            batches: [
              {
                batchName: "32-202407110607",
                harvest: 1,
              },
              {
                batchName: "32-202407110707",
                harvest: 1,
              },
            ],
          },
        ],
      },
      {
        name: "NPK",
        totalHarvest: 0,
        unit: "KG",
        data: [
          {
            name: "test 2",
            harvest: 0,
            batches: [],
          },
        ],
      },
    ],
  },
  mortalityRate: {
    chartOption: {
      type: "donut",
      isLegend: true,
    },
    timeline: {
      lastQuarter: "Q2",
      runningMonths: ["July", "August"],
    },
    graphData: [
      {
        name: "Germination",
        total: 0,
      },
      {
        name: "Nursery",
        total: 0,
      },
      {
        name: "Vegetative",
        total: 0,
      },
      {
        name: "Flowering/Fruiting",
        total: 0,
      },
      {
        name: "Harvest",
        total: 0,
      },
    ],
  },
  dashboardTasks: {
    chartOption: {
      type: "donut",
      isLegend: true,
    },
    timeline: {
      lastQuarter: "Q2",
      runningMonths: ["July", "August"],
    },
    graphData: [
      {
        name: "OPEN",
        total: 2,
      },
      {
        name: "IN_REVIEW",
        total: 2,
      },
      {
        name: "CANCELLED",
        total: 2,
      },
      {
        name: "CLOSED",
        total: 2,
      },
    ],
  },
  farmMetrics: {
    totalPolyhouses: 7,
    totalReservoirs: 4,
    totalNurseries: 3,
    totalZones: 5,
  },
};

const dummyUser = {
  users: {
    entities: {
      users: {
        "21f3bd3a-9011-70fd-8aba-8ed6189af0fe": {
          userId: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
          firstName: "Ravi",
          lastName: "Soni",
          phone: "+919782546549",
          roles: null,
          role: "OWNER",
          organisationId: null,
          createdBy: "21f3bd3a-9011-70fd-8aba-8ed6189af0fe",
          updatedBy: null,
          createdDate: "2024-06-11T11:05:20.656Z",
          updatedDate: 0,
        },
      },
    },
    result: ["21f3bd3a-9011-70fd-8aba-8ed6189af0fe"],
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

jest.mock("@/utilities/toast", () => ({
  errorToast: jest.fn(),
}));

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("Dashboard index", () => {
  let store: any;

  beforeEach(() => {
    store = setupDefaultStore();
  });

  test("should render dashboard", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<Dashboard />, { store });

    const mortalityRateCardTitle = screen.getByText(
      `${getTranslation("dashboard.mortalityRate")}`
    );

    const harvestedBreakupCardTitle = screen.getByText(
      `${getTranslation("dashboard.harvestedBreakup")}`
    );
    const taskCardTitle = screen.getByText(`${getTranslation("global.tasks")}`);
    const batchesGraphCardTitle = screen.getByText(
      `${getTranslation("dashboard.batchesHarvest")}`
    );

    expect(batchesGraphCardTitle).toBeInTheDocument();
    expect(taskCardTitle).toBeInTheDocument();
    expect(harvestedBreakupCardTitle).toBeInTheDocument();
    expect(mortalityRateCardTitle).toBeInTheDocument();
  });

  test("should request graph details", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<Dashboard />, { store });
    expect(store.dispatch).toHaveBeenCalledWith(
      DashboardActions.requestFarmMetrics("fm0a0a202e")
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      DashboardActions.requestHarvestedBreakup("fm0a0a202e")
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      DashboardActions.requestMortalityRate("fm0a0a202e")
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      DashboardActions.requestDashboardTasks("fm0a0a202e")
    );
    expect(store.dispatch).toHaveBeenCalledWith(
      DashboardActions.requestBatchHarvest("fm0a0a202e")
    );
  });
});

describe("MortalityRate component", () => {
  let store: any;

  beforeEach(() => {
    store = setupDefaultStore();
  });

  test("should render MortalityRate", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<MortalityRate />, { store });

    const mortalityRateCardTitle = screen.getByText(
      `${getTranslation("dashboard.mortalityRate")}`
    );
    expect(mortalityRateCardTitle).toBeInTheDocument();
  });

  test("should display error on MortalityRate", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
      error: {
        [DashboardActions.REQUEST_MORTALITY_RATE_FINISHED]: {
          errors: [{ message: "Error occurred" }],
        },
      },
    });

    renderWithProvider(<MortalityRate />, { store });
    expect(screen.getByText("Error occurred")).toBeInTheDocument();
  });

  test("should render loader in MortalityRate", async () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
      requesting: {
        [DashboardActions.REQUEST_MORTALITY_RATE]: true,
      },
    });

    renderWithProvider(<MortalityRate />, { store });

    const loader = await screen.findByTestId("mortalityRate-loader");
    expect(loader).toBeInTheDocument();
  });

  test("should dispatch requestMortalityRate action on clicking refresh button", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<MortalityRate />, { store });

    const refreshButton = screen.getByTestId("mortalityRate-refresh-button");
    fireEvent.click(refreshButton);

    expect(store.dispatch).toHaveBeenCalledWith(
      DashboardActions.requestMortalityRate("fm0a0a202e")
    );
  });
});

describe("HarvestedBreakup component", () => {
  let store: any;

  beforeEach(() => {
    store = setupDefaultStore();
  });

  test("should render HarvestedBreakup component", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<HarvestedBreakup />, { store });

    const harvestedBreakupCardTitle = screen.getByText(
      `${getTranslation("dashboard.harvestedBreakup")}`
    );
    expect(harvestedBreakupCardTitle).toBeInTheDocument();
  });

  test("should display error on HarvestedBreakup", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
      error: {
        [DashboardActions.REQUEST_HARVESTED_BREAKUP_FINISHED]: {
          errors: [{ message: "Error occurred" }],
        },
      },
    });

    renderWithProvider(<HarvestedBreakup />, { store });
    expect(screen.getByText("Error occurred")).toBeInTheDocument();
  });

  test("should render loader in HarvestedBreakup", async () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
      requesting: {
        [DashboardActions.REQUEST_HARVESTED_BREAKUP]: true,
      },
    });

    renderWithProvider(<HarvestedBreakup />, { store });

    const loader = await screen.findByTestId("harvestedBreakup-loader");
    expect(loader).toBeInTheDocument();
  });

  test("should dispatch requestHarvestedBreakup action on clicking refresh button", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<HarvestedBreakup />, { store });

    const refreshButton = screen.getByTestId("harvestedBreakup-refresh-button");
    fireEvent.click(refreshButton);

    expect(store.dispatch).toHaveBeenCalledWith(
      DashboardActions.requestHarvestedBreakup("fm0a0a202e")
    );
  });
});

describe("TasksGraph component", () => {
  let store: any;

  beforeEach(() => {
    store = setupDefaultStore();
  });

  test("should render TasksGraph", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<TasksGraph />, { store });

    const taskCardTitle = screen.getByText(`${getTranslation("global.tasks")}`);
    expect(taskCardTitle).toBeInTheDocument();
  });

  test("should display error on TasksGraph", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
      error: {
        [DashboardActions.REQUEST_DASHBOARD_TASKS_FINISHED]: {
          errors: [{ message: "Error occurred" }],
        },
      },
    });

    renderWithProvider(<TasksGraph />, { store });
    expect(screen.getByText("Error occurred")).toBeInTheDocument();
  });

  test("should render loader in TasksGraph", async () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
      requesting: {
        [DashboardActions.REQUEST_DASHBOARD_TASKS]: true,
      },
    });

    renderWithProvider(<TasksGraph />, { store });

    const loader = await screen.findByTestId("task-loader");
    expect(loader).toBeInTheDocument();
  });

  test("should dispatch requestDashboardTasks action on clicking refresh button", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<TasksGraph />, { store });

    const refreshButton = screen.getByTestId("task-refresh-button");
    fireEvent.click(refreshButton);

    expect(store.dispatch).toHaveBeenCalledWith(
      DashboardActions.requestDashboardTasks("fm0a0a202e")
    );
  });
});

describe("BatchesGraph component", () => {
  let store: any;

  beforeEach(() => {
    store = setupDefaultStore();
  });

  test("should render BatchesGraph", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<BatchesGraph />, { store });

    const batchesGraphCardTitle = screen.getByText(
      `${getTranslation("dashboard.batchesHarvest")}`
    );
    expect(batchesGraphCardTitle).toBeInTheDocument();
  });

  test("should display error on BatchesGraph", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
      error: {
        [DashboardActions.REQUEST_BATCH_HARVEST_FINISHED]: {
          errors: [{ message: "Error occurred" }],
        },
      },
    });

    renderWithProvider(<BatchesGraph />, { store });
    expect(screen.getByText("Error occurred")).toBeInTheDocument();
  });

  test("should render loader in BatchesGraph", async () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
      requesting: {
        [DashboardActions.REQUEST_BATCH_HARVEST]: true,
      },
    });

    renderWithProvider(<BatchesGraph />, { store });

    const loader = await screen.findByTestId("batchGraph-loader");
    expect(loader).toBeInTheDocument();
  });

  test("should dispatch requestBatchHarvest action on clicking refresh button", () => {
    store = setupDefaultStore({
      farms: { ...dummyFarms },
      users: { ...dummyUser },
      dashboard: { ...dummyDashboard },
    });
    renderWithProvider(<BatchesGraph />, { store });

    const refreshButton = screen.getByTestId("batchGraph-refresh-button");
    fireEvent.click(refreshButton);

    expect(store.dispatch).toHaveBeenCalledWith(
      DashboardActions.requestBatchHarvest("fm0a0a202e")
    );
  });
});
