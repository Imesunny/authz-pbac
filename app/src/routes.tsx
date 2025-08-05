import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./components/layout";
import routePaths from "./config/routePaths";

import { useEffect, useState } from "react";
import SplashScreen from "./components/layout/splash-screen/index.tsx";
import Documentation from "./documentation/index.tsx";
import { useAppDispatch } from "./hooks/redux.ts";
import Alerts from "./pages/alertConfigs/alerts/index.tsx";
import AlertConfigs from "./pages/alertConfigs/index.tsx";
import ForgotPassword from "./pages/auth/forgotPassword";
import Login from "./pages/auth/login";
import OtpVerification from "./pages/auth/otpVerification/otpVerification.tsx";
import SignUp from "./pages/auth/signUp";
import Controls from "./pages/controls/index.tsx";
import CustomerCreateUpdate from "./pages/customer/customerCreateUpdate.tsx";
import Customers from "./pages/customer/index.tsx";
import Dashboard from "./pages/dashboard";
import CropMonitoring from "./pages/dashboard/ndvi/cropMonitoring.tsx";
import NdviComponent from "./pages/dashboard/ndvi/index.tsx";
import Reports from "./pages/dashboard/reports/index.tsx";
import Alarm from "./pages/devices/deviceDetails/alarmSetting.tsx";
import Calibration from "./pages/devices/deviceDetails/calibration.tsx";
import ClockSetting from "./pages/devices/deviceDetails/clockSetting.tsx";
import Configration from "./pages/devices/deviceDetails/configration.tsx";
import DeviceDosing from "./pages/devices/deviceDetails/deviceDosing.tsx";
import DosingChannel from "./pages/devices/deviceDetails/dosingChannel.tsx";
import ExternalDosing from "./pages/devices/deviceDetails/externalDosing/externalDosing.tsx";
import ExternalDosingSchedule from "./pages/devices/deviceDetails/externalDosing/externalDosingSchedule.tsx";
import Recipe from "./pages/devices/deviceDetails/externalDosing/recipe.tsx";
import DeviceDeatils from "./pages/devices/deviceDetails/index.tsx";
import Irrigation from "./pages/devices/deviceDetails/irrigation.tsx";
import Overrides from "./pages/devices/deviceDetails/overrides.tsx";
import SwitchScheduling from "./pages/devices/deviceDetails/switchScheduling.tsx";
import Device from "./pages/devices/index.tsx";
import Rules from "./pages/devices/rules/index.tsx";
import Farm from "./pages/farm";
import CreateFarm from "./pages/farm/CreateFarm";
import FarmDetails from "./pages/farm/farmDetails/index.tsx";
import Inventory from "./pages/inventory";
import AddInventory from "./pages/inventory/addInventory";
import DosingUnitOnboarding from "./pages/onboarding/dosingUnit/index.tsx";
import Onboarding from "./pages/onboarding/index.tsx";
import RouterOnboarding from "./pages/onboarding/routerOnboarding/index.tsx";
import Standalone from "./pages/onboarding/standalone/index.tsx";
import VerifyQR from "./pages/onboarding/verifyQR/index.tsx";
import Organization from "./pages/organization";
import Polyhouse from "./pages/polyhouse";
import AddPolyhouse from "./pages/polyhouse/addPolyhouse.tsx";
import PolyhouseDetails from "./pages/polyhouse/polyhouseDetails";
import AddLifeCycle from "./pages/polyhouse/polyhouseDetails/Components/LifeCycle/addUpdateLifecycle";
import LifeCycle from "./pages/polyhouse/polyhouseDetails/Components/LifeCycle/index.tsx";
import StartLifeCycle from "./pages/polyhouse/polyhouseDetails/Components/LifeCycle/startLifeCycle/index.tsx";
import Nursery from "./pages/polyhouse/polyhouseDetails/Components/Nursery/index.tsx";
import NurseryDetails from "./pages/polyhouse/polyhouseDetails/Components/Nursery/nurseryDetails.tsx";
import SensorDetails from "./pages/polyhouse/polyhouseDetails/Components/Sensor/sensorDetails.tsx";
import Zones from "./pages/polyhouse/polyhouseDetails/Components/Zones/index.tsx";
import ZoneDetails from "./pages/polyhouse/polyhouseDetails/Components/Zones/zoneDetails.tsx";
import Profile from "./pages/profile";
import Reservoirs from "./pages/reservoirs";
import AddReservoir from "./pages/reservoirs/AddReserviour/index.tsx";
import AddSale from "./pages/sales/addSale.tsx";
import Sales from "./pages/sales/index.tsx";
import InvoiceDetails from "./pages/sales/invoiceDetails.tsx";
import UpdateSaleInvoice from "./pages/sales/updateInvoice.tsx";
import Tasks from "./pages/tasks";
import UserManagement from "./pages/userManagement";
import Workflow from "./pages/workflow";
import AddUpdateWorkflow from "./pages/workflow/addUpdateWorkflow";
import OrganizationActions from "./redux/organization/actions.ts";
import SessionActions from "./redux/session/actions.ts";
import { getIsAuthenticated } from "./utilities/localStorage.ts";
import DeviceWorkflows from "./pages/devices/deviceWorkflows/index.tsx";
import AddUpdateDeviceWorkflow from "./pages/devices/deviceWorkflows/addUpdateWorkflow.tsx";
import SoilHealth from "./pages/dashboard/soilHealth/index.tsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <Dashboard />,
      },
      {
        path: routePaths.farmDetails,
        element: <FarmDetails />,
      },
      {
        path: routePaths.cropHealth,
        element: <NdviComponent />,
      },
      {
        path: routePaths.soilHealth,
        element: <SoilHealth />,
      },
      {
        path: routePaths.cropMonitoring,
        element: <CropMonitoring />,
      },
      {
        path: routePaths.userManagement,
        element: <UserManagement />,
      },
      {
        path: routePaths.farm,
        element: <Farm />,
      },
      {
        path: routePaths.polyhouse,
        element: <Polyhouse />,
      },
      {
        path: routePaths.plot,
        element: <Polyhouse />,
      },
      {
        path: routePaths.polyhouseCreate,
        element: <AddPolyhouse />,
      },
      {
        path: routePaths.plotCreate,
        element: <AddPolyhouse />,
      },
      {
        path: routePaths.polyhouseDetails,
        element: <PolyhouseDetails />,
      },
      {
        path: routePaths.plotDetails,
        element: <PolyhouseDetails />,
      },
      {
        path: routePaths.nurseries,
        element: <Nursery />,
      },
      {
        path: routePaths.nurseryDetails,
        element: <NurseryDetails />,
      },
      {
        path: routePaths.zones,
        element: <Zones />,
      },
      {
        path: routePaths.plotZones,
        element: <Zones />,
      },
      {
        path: routePaths.zoneDetails,
        element: <ZoneDetails />,
      },
      {
        path: routePaths.plotZoneDetails,
        element: <ZoneDetails />,
      },
      {
        path: routePaths.polyhouseSensorDetails,
        element: <SensorDetails />,
      },
      {
        path: routePaths.plotPolyhouseSensorDetails,
        element: <SensorDetails />,
      },
      {
        path: routePaths.zoneSensorDetails,
        element: <SensorDetails />,
      },
      {
        path: routePaths.plotZoneSensorDetails,
        element: <SensorDetails />,
      },
      {
        path: routePaths.nurserySensorDetails,
        element: <SensorDetails />,
      },
      {
        path: routePaths.lifeCycle,
        element: <LifeCycle />,
      },
      {
        path: routePaths.plotLifeCycle,
        element: <LifeCycle />,
      },
      {
        path: routePaths.addLifeCycle,
        element: <AddLifeCycle />,
      },
      {
        path: routePaths.plotAddLifeCycle,
        element: <AddLifeCycle />,
      },
      {
        path: routePaths.updateLifeCycle,
        element: <AddLifeCycle />,
      },
      {
        path: routePaths.plotUpdateLifeCycle,
        element: <AddLifeCycle />,
      },
      {
        path: routePaths.startLifeCycle,
        element: <StartLifeCycle />,
      },
      {
        path: routePaths.plotStartLifeCycle,
        element: <StartLifeCycle />,
      },
      {
        path: routePaths.reservoirs,
        element: <Reservoirs />,
      },
      {
        path: routePaths.reservoirCreate,
        element: <AddReservoir />,
      },
      {
        path: routePaths.inventory,
        element: <Inventory />,
      },
      {
        path: routePaths.addInventory,
        element: <AddInventory />,
      },
      {
        path: routePaths.tasks,
        element: <Tasks />,
      },
      {
        path: routePaths.template,
        element: <Workflow />,
      },
      {
        path: routePaths.templateCreate,
        element: <AddUpdateWorkflow />,
      },
      {
        path: routePaths.templateUpdate,
        element: <AddUpdateWorkflow />,
      },
      {
        path: routePaths.farmCreate,
        element: <CreateFarm />,
      },
      {
        path: routePaths.profile,
        element: <Profile />,
      },
      {
        path: routePaths.customers,
        element: <Customers />,
      },
      {
        path: routePaths.customerCreate,
        element: <CustomerCreateUpdate />,
      },
      {
        path: routePaths.sales,
        element: <Sales />,
      },
      {
        path: routePaths.salesCreate,
        element: <AddSale />,
      },
      {
        path: routePaths.salesUpdate,
        element: <AddSale />,
      },
      {
        path: routePaths.salesInvoiceDetails,
        element: <InvoiceDetails />,
      },
      {
        path: routePaths.alertConfig,
        element: <AlertConfigs />,
      },
      {
        path: routePaths.alerts,
        element: <Alerts />,
      },
      {
        path: routePaths.reports,
        element: <Reports />,
      },
      {
        path: routePaths.salesInvoiceUpdate,
        element: <UpdateSaleInvoice />,
      },
      {
        path: routePaths.devices,
        element: <Device />,
      },
      {
        path: routePaths.deviceDetils,
        element: <DeviceDeatils />,
      },
      {
        path: routePaths.switchScheduling,
        element: <SwitchScheduling />,
      },
      {
        path: routePaths.deviceConfigure,
        element: <Configration />,
      },
      {
        path: routePaths.irrigation,
        element: <Irrigation />,
      },
      {
        path: routePaths.deviceDosing,
        element: <DeviceDosing />,
      },
      {
        path: routePaths.deviceCalibration,
        element: <Calibration />,
      },
      {
        path: routePaths.deviceAlarmSetting,
        element: <Alarm />,
      },
      {
        path: routePaths.deviceClockSetting,
        element: <ClockSetting />,
      },
      {
        path: routePaths.deviceOverrides,
        element: <Overrides />,
      },
      {
        path: routePaths.deviceDosings,
        element: <DosingChannel />,
      },
      {
        path: routePaths.rules,
        element: <Rules />,
      },
      {
        path: routePaths.recipe,
        element: <Recipe />,
      },
      {
        path: routePaths.externalDosing,
        element: <ExternalDosing />,
      },
      {
        path: routePaths.externalDosingSchedule,
        element: <ExternalDosingSchedule />,
      },
      {
        path: routePaths.irrigationControl,
        element: <Controls />,
      },
      {
        path: routePaths.deviceWorkflows,
        element: <DeviceWorkflows />,
      },
      {
        path: routePaths.createDeviceWorkflow,
        element: <AddUpdateDeviceWorkflow />,
      },
      {
        path: routePaths.updateDeviceWorkflow,
        element: <AddUpdateDeviceWorkflow />,
      },
    ],
  },

  {
    path: routePaths.onboarding,
    element: <Onboarding />,
  },

  {
    path: routePaths.routerOnboarding,
    element: <RouterOnboarding />,
  },

  {
    path: routePaths.dosingOnboarding,
    element: <DosingUnitOnboarding />,
  },

  {
    path: routePaths.organization,
    element: <Organization />,
  },
  {
    path: routePaths.login,
    element: <Login />,
  },
  {
    path: routePaths.signUp,
    element: <SignUp />,
  },
  {
    path: routePaths.forgotPassword,
    element: <ForgotPassword />,
  },
  {
    path: routePaths.userVerfication,
    element: <OtpVerification />,
  },
  {
    path: routePaths.documentation,
    element: <Documentation />,
  },
  {
    path: routePaths.verifyQR,
    element: <VerifyQR />,
  },
  {
    path: routePaths.onboardingStandaloneDevice,
    element: <Standalone />,
  }
]);

const AppRoutes = () => {
  const dispatch = useAppDispatch();

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (getIsAuthenticated()) {
      dispatch(SessionActions.refreshTokenSilently(true));
      dispatch(SessionActions.getLanguageFromStorage());
      dispatch(OrganizationActions.getOrganizationFromStorage());
    }

    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <SplashScreen />;
  }

  return <RouterProvider router={router} />;
};

export default AppRoutes;
