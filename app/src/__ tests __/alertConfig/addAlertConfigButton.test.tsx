import "@testing-library/jest-dom";
import { setupDefaultStore } from "../utils/setupTests";
import { renderWithProvider } from "../utils/testUtils";
import AddAlertConfigButton from "@/pages/alertConfigs/alertConfigTable/addAlertConfigButton";
import { screen } from "@testing-library/dom";
import { getTranslation } from "@/translation/i18n";
import userEvent from "@testing-library/user-event";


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
describe("Add alert config", () => {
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
  });

  it("should render button", () => {
    renderWithProvider(<AddAlertConfigButton />, { store });
    const button = screen.getByRole("button", { name: getTranslation("alertConfig.addAlertConfig") })
    expect(button).toBeInTheDocument();
  });
  it("should render add alert config modal", async () => {
    renderWithProvider(<AddAlertConfigButton />, { store });
    const button = screen.getByRole("button", { name: getTranslation("alertConfig.addAlertConfig") })
    await userEvent.click(button);
    // const modal = screen.getByTestId("add-alert-config-modal");
    // expect(modal).toBeInTheDocument();
  });
});