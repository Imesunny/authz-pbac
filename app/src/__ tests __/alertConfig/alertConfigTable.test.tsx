import "@testing-library/jest-dom";
import { setupDefaultStore } from "../utils/setupTests";
import { renderWithProvider } from "../utils/testUtils";
import AlertConfigTable from "@/pages/alertConfigs/alertConfigTable/alertConfigTable";
import AlertConfigActions from "@/redux/alertConfigs/action";
import { screen } from "@testing-library/dom";

let users = {
    entities: {
      users: {
        "91f37d7a-a001-706f-ca02-9cd7f3ede4ca": {
          userId: "91f37d7a-a001-706f-ca02-9cd7f3ede4ca",
          firstName: "Akash",
          lastName: "Kalukhe",
          phone: "+919403442848",
          roles: ["OWNER"],
          role: null,
          organisationId: null,
          createdBy: "51235d5a-7021-7074-84ba-867bf591d50f",
          updatedBy: null,
          createdDate: "2024-10-04T09:43:13.732Z",
          updatedDate: 0,
        },
        "b1737d7a-60d1-70a0-b2d6-50ae47e2545d": {
          userId: "b1737d7a-60d1-70a0-b2d6-50ae47e2545d",
          firstName: "Dheeraj",
          lastName: "Kanse",
          phone: "+919579110603",
          roles: ["FARM_MANAGER"],
          role: null,
          organisationId: null,
          createdBy: "91f37d7a-a001-706f-ca02-9cd7f3ede4ca",
          updatedBy: null,
          createdDate: "2024-10-04T10:41:24.550Z",
          updatedDate: 0,
        },
        "71b3fdfa-f011-70b6-85da-a86763c7290a": {
          userId: "71b3fdfa-f011-70b6-85da-a86763c7290a",
          firstName: "Nahid",
          lastName: "Ali",
          phone: "+918824722331",
          roles: ["ADMIN"],
          role: null,
          organisationId: null,
          createdBy: "c1533dea-b011-70c0-e15f-ad8a6af8e0a4",
          updatedBy: null,
          createdDate: "2024-10-10T11:48:33.947Z",
          updatedDate: 0,
        },
      },
    },
    result: [
      "91f37d7a-a001-706f-ca02-9cd7f3ede4ca",
      "b1737d7a-60d1-70a0-b2d6-50ae47e2545d",
      "71b3fdfa-f011-70b6-85da-a86763c7290a",
    ],
}

let alertConfigs={
    entities: {
      alertConfigs: {
        '676cf0b398280989a3c9ee21': {
          alertConfigId: '676cf0b398280989a3c9ee21',
          organisationId: 'or1258e98b',
          name: 'Test',
          periodicity: 5,
          periodicityUnit: 'MINUTES',
          channels: [
            'WHATSAPP'
          ],
          subscribers: [
            '71b3fdfa-f011-70b6-85da-a86763c7290a'
          ],
          polyhouseId: 'pliotnet01',
          conditions: {
            all: [
              {
                fact: 'snnetwork1PMSOILTEMP',
                operator: 'greaterThan',
                value: 20,
                params: {
                  sensorId: 'snnetwork1',
                  parameterId: 'PMSOILTEMP'
                }
              }
            ]
          },
          type: null,
          isActive: false,
          createdBy: '71b3fdfa-f011-70b6-85da-a86763c7290a',
          updatedBy: '71b3fdfa-f011-70b6-85da-a86763c7290a',
          createdDate: '2024-12-26T05:59:15.920Z',
          updatedDate: '2024-12-26T06:07:12.475Z'
        },
        '676cfc0d7869257f523b1154': {
          alertConfigId: '676cfc0d7869257f523b1154',
          organisationId: 'or1258e98b',
          name: 'device status',
          periodicity: 3,
          periodicityUnit: 'MINUTES',
          channels: [
            'WHATSAPP'
          ],
          subscribers: [
            '71b3fdfa-f011-70b6-85da-a86763c7290a'
          ],
          polyhouseId: null,
          conditions: {
            any: [
              {
                fact: 'dvnetiot01',
                operator: 'equal',
                value: 0
              }
            ]
          },
          type: 'deviceStatus',
          isActive: true,
          createdBy: '71b3fdfa-f011-70b6-85da-a86763c7290a',
          updatedBy: '71b3fdfa-f011-70b6-85da-a86763c7290a',
          createdDate: '2024-12-26T06:47:41.483Z',
          updatedDate: '2024-12-26T07:10:33.765Z'
        }
      }
    },
    result: [
      '676cf0b398280989a3c9ee21',
      '676cfc0d7869257f523b1154'
    ]
  }

describe("Alert config table", () => {
  let store: any;
  let consoleErrorMock: any;
  let consoleWarnMock: any;
  beforeAll(() => {
    consoleErrorMock = jest.spyOn(console, "error").mockImplementation(() => {
      return;
      // if (JSON.stringify(message)?.includes("findDOMNode is deprecated")) {
      //   return;
      // }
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
      farms: {
        selectedFarmId: "fma5a3555d",
      },
      alertConfigs: {
        alertConfigs: alertConfigs,
        selectedAlertConfig: null,
        alerts: [],
        alertsInNotification: [],
        totalAlerts: 0,
        alertIsActive: false,
        selectedAlerts: null,
      },
      users: {
        users: users
      },
    });
  });
  it("should call alert configs on first render", () => {
    store = setupDefaultStore({
      farms: {
        selectedFarmId: "fma5a3555d",
      },
      alertConfigs: {
        alertConfigs: null,
        selectedAlertConfig: null,
        alerts: [],
        alertsInNotification: [],
        totalAlerts: 0,
        alertIsActive: false,
        selectedAlerts: null,
      },
      users: {
        users: users
      },
    });
    renderWithProvider(<AlertConfigTable />, { store });
    expect(store.dispatch).toHaveBeenCalledWith(
      AlertConfigActions.requestAlertConfigs()
    );
  });
  it("should render table with data", () => {
    renderWithProvider(<AlertConfigTable />, { store });
    expect(screen.getByText("Test")).toBeInTheDocument()
    expect(screen.getByText("device status")).toBeInTheDocument()
    expect(screen.getByText("5 Minutes")).toBeInTheDocument()
    expect(screen.getByText("3 Minutes")).toBeInTheDocument()
    expect(screen.getAllByText("WHATSAPP")[0]).toBeInTheDocument()
  });
  it("should give error on fetch test alert configs failure", () => {
    store = setupDefaultStore({
      farms: {
        selectedFarmId: "fma5a3555d",
      },
      alertConfigs: {
        alertConfigs: null,
        selectedAlertConfig: null,
        alerts: [],
        alertsInNotification: [],
        totalAlerts: 0,
        alertIsActive: false,
        selectedAlerts: null,
      },
      users: {
        users: users
      },
      error: {
        [AlertConfigActions.REQUEST_ALERT_CONFIGS_FINISHED]: {
          errors: [
            {
              error: "Undefined",
              message: "Unauthorized",
              type: "error",
              location: "",
            },
          ],
          exception: "UnauthorizedException",
          path: "/v2/alert-configs",
          code: 401,
          timestamp: 1719331473887,
          actionType: "REQUEST_ALERT_CONFIGS_FINISHED",
        },
      },
    });
    renderWithProvider(<AlertConfigTable />, { store });
    expect(screen.getByText("Unauthorized")).toBeInTheDocument();
  });
  it("should show loder on fetching data", () => {
    store = setupDefaultStore({
        farms: {
          selectedFarmId: "fma5a3555d",
        },
        alertConfigs: {
          alertConfigs: null,
          selectedAlertConfig: null,
          alerts: [],
          alertsInNotification: [],
          totalAlerts: 0,
          alertIsActive: false,
          selectedAlerts: null,
        },
        users: {
          users: users
        },
        requesting: {
            [AlertConfigActions.REQUEST_ALERT_CONFIGS]: true,
          },
      });

    renderWithProvider(<AlertConfigTable />, { store });
    expect(screen.getByTestId("loader")).toBeInTheDocument();
  });
});
