import * as reduxHooks from "@/hooks/redux";

import Workflow from "@/pages/workflow";
import WorkflowActions from "@/redux/workflow/actions";
import { getTranslation } from "@/translation/i18n";
import "@testing-library/jest-dom";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setupDefaultStore } from "../utils/setupTests";
import { renderWithProvider } from "../utils/testUtils";
import routePaths from "@/config/routePaths";

const dummyCustomers = {
  entities: {
    customers: {
      "67520f385b6bc515ed2520cd": {
        id: "67520f385b6bc515ed2520cd",
        name: "XYZ updated 3",
        ownerName: "Jane Doe",
        phoneNumber: "8529363446",
        organisationId: "or02de7ab8",
        email: "hsoni2962@gmail.com",
        addresses: [],
        bankDetail: {
          bankName: null,
          accountNo: null,
          ifscCode: null,
          branch: null,
        },
        legal: {
          fssai: "9876543210FSSAI",
          gst: "22XYZAB1234F1Z5",
          pan: "XYZAB1234F",
          tan: "TAN67890",
        },
      },
      "67593cd9c106ef0a602af3bc": {
        id: "67593cd9c106ef0a602af3bc",
        name: "Growloc",
        ownerName: "Ravi ji",
        phoneNumber: "9785465445",
        organisationId: "or02de7ab8",
        email: "ravi@gmail.com",
        addresses: [
          {
            id: "675c7e04c479dc4d42eb7e84",
            state: "Rajasthan",
            pinCode: "311002",
            area: "F-5 Riddhi Siddhi enclave , Haled Road",
            city: "Bhilwara",
            country: "india",
            type: "customer",
          },
          {
            id: "675c7e04c479dc4d42eb7e85",
            state: "Rajasthan",
            pinCode: "311001",
            area: "F-5 Riddhi Siddhi enclave , Haled Road",
            city: "Bhilwara",
            country: "india",
            type: "billing",
          },
          {
            id: "675c7e04c479dc4d42eb7e86",
            state: "Rajasthan",
            pinCode: "311001",
            area: "F-5 Riddhi Siddhi enclave , Haled Road",
            city: "Bhilwara",
            country: "india",
            type: "shipping",
          },
          {
            id: "675c7e04c479dc4d42eb7e87",
            state: "Rajasthan",
            pinCode: "311001",
            area: "Highway",
            city: "Bhilwara",
            country: "india",
            type: "shipping",
          },
          {
            id: "675c7e04c479dc4d42eb7e88",
            state: "29",
            pinCode: "9782546549",
            area: "pune , maharashtra",
            city: "Bhilwara",
            country: "india",
            type: "billing",
          },
        ],
        bankDetail: {
          bankName: "HDFC bank",
          accountNo: "564564gdsfg5",
          ifscCode: "asdf34r",
          branch: "goldy",
        },
        legal: {
          fssai: "fssai123",
          gst: "28OZTTQ6463C8Z9",
          pan: "MLIPS0595R",
          tan: "tan2345",
        },
      },
      "6762681356cd5287a595c2fb": {
        id: "6762681356cd5287a595c2fb",
        name: "Ravi ji",
        ownerName: "Ravi Soni",
        phoneNumber: "9782546549",
        organisationId: "or02de7ab8",
        email: "test@yopmail.com",
        addresses: [
          {
            id: "6762684bf5a6ed974a2c7a27",
            state: "Rajasthan",
            pinCode: "311001",
            area: "F-5 Riddhi Siddhi enclave , Haled Road",
            city: "Bhilwara",
            country: "india",
            type: "customer",
          },
          {
            id: "6762684bf5a6ed974a2c7a28",
            state: "maharashtra",
            pinCode: "311001",
            area: "shivaji nagar",
            city: "pune",
            country: "india",
            type: "billing",
          },
        ],
        bankDetail: {
          bankName: "HDFC bank",
          accountNo: "234234234324",
          ifscCode: "234sdfsdf",
          branch: "PLATINUM PLAZA BRANCH sdf",
        },
        legal: {
          fssai: "fssai123fsdfsdf",
          gst: "28OZTTQ6463C8Z9",
          pan: "MLIPS0595R",
          tan: "tan2345",
        },
      },
    },
  },
  result: [
    "67520f385b6bc515ed2520cd",
    "67593cd9c106ef0a602af3bc",
    "6762681356cd5287a595c2fb",
  ],
};
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

const mockDispatch = jest.fn();
jest.spyOn(reduxHooks, "useAppDispatch").mockReturnValue(mockDispatch);

describe("Workflow Page", () => {
  let store: any;

  beforeEach(() => {
    store = setupDefaultStore();
  });

  test("should render Workflow page with title, buttons, and table", () => {
    renderWithProvider(<Workflow />, { store });

    expect(
      screen.getByText(getTranslation("global.workflows"))
    ).toBeInTheDocument();

    expect(screen.getByTestId("refresh-btn")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: getTranslation("workflow.addWorkflow"),
      })
    ).toBeInTheDocument();

    expect(screen.getByText(getTranslation("global.name"))).toBeInTheDocument();
    expect(
      screen.getByText(getTranslation("global.createdDate"))
    ).toBeInTheDocument();
    expect(
      screen.getByText(getTranslation("global.updatedDate"))
    ).toBeInTheDocument();
  });

  test("should call handleInitWorkflowRequest when workflowList is empty", () => {
    renderWithProvider(<Workflow />, { store });

    expect(mockDispatch).toHaveBeenCalledWith(
      WorkflowActions.requestWorkflow()
    );
  });

  test("should call handleInitWorkflowRequest on refresh button click", async () => {
    renderWithProvider(<Workflow />, { store });

    await userEvent.click(screen.getByTestId("refresh-btn"));

    expect(mockDispatch).toHaveBeenCalledWith(
      WorkflowActions.requestWorkflow()
    );
  });

  test("should navigate to workflowCreate on Add Workflow button click", async () => {
    renderWithProvider(<Workflow />, { store });

    await userEvent.click(
      screen.getByRole("button", {
        name: getTranslation("workflow.addWorkflow"),
      })
    );

    expect(mockNavigate).toHaveBeenCalledWith(routePaths.templateCreate);
  });

  test("should render correct number of rows in the table", () => {
    store.getState().workflows.workflows = dummyCustomers;

    renderWithProvider(<Workflow />, { store });

    expect(screen.getAllByRole("row")).toHaveLength(3);
  });

  test("should render row with proper data in the table", () => {
    store.getState().workflows.workflows = dummyCustomers;

    renderWithProvider(<Workflow />, { store });

    expect(screen.getByText("Workflow 1")).toBeInTheDocument();
    expect(screen.getByText("10 Sep 2024")).toBeInTheDocument();
    expect(screen.getByText("11 Sep 2024")).toBeInTheDocument();
  });

  test("should navigate to workflowUpdate on row click", async () => {
    store.getState().workflows.workflows = dummyCustomers;

    renderWithProvider(<Workflow />, { store });

    await userEvent.click(screen.getByText("Workflow 1"));

    expect(mockNavigate).toHaveBeenCalledWith(
      routePaths.templateUpdate.replace(":workflowId", "wf2c941003")
    );
  });

  test("should display loading indicator when loading is true", () => {
    store.getState().requesting[WorkflowActions.REQUEST_WORKFLOW] = true;

    renderWithProvider(<Workflow />, { store });

    expect(screen.getByTestId("loader")).toBeInTheDocument();
  });

  test("should display error message if there is an error", () => {
    store.getState().error[WorkflowActions.REQUEST_WORKFLOW_FINISHED] = {
      errors: [{ message: "Network Error" }],
    };

    renderWithProvider(<Workflow />, { store });

    expect(screen.getByText("Network Error")).toBeInTheDocument();
  });
});
