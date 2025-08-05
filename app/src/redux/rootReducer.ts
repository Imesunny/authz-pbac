import { Action, combineReducers } from "redux";
import account from "./account/reducer";
import AppActions from "./actions";
import alertConfigs from "./alertConfigs/reducer";
import auditLogs from "./auditLogs/reducer";
import breadcrumb from "./breadcrumb/reducer";
import customers from "./customer/reducer";
import dashboard from "./dashboard/reducer";
import device from "./device/reducer";
import error from "./error/errorReducer";
import farms from "./farm/reducer";
import inventories from "./inventory/reducer";
import irrigation from "./irrigation/reducer";
import onboarding from "./onboarding/reducer";
import organizations from "./organization/reducer";
import polyhouses from "./polyhouse/reducer";
import preferenceReducer from "./preferences/reducer";
import requesting from "./requesting/requestingReducer";
import reservoirs from "./reservoir/reducer";
import sales from "./sale/reducer";
import session from "./session/reducer";
import soilHealthReducer from "./soilHealth/reducer";
import tasks from "./task/reducer";
import users from "./user/reducer";
import workflows from "./workflow/reducer";

const appReducer = combineReducers({
  session,
  account,
  error,
  requesting,
  users,
  farms,
  organizations,
  polyhouses,
  inventories,
  workflows,
  reservoirs,
  tasks,
  dashboard,
  customers,
  sales,
  alertConfigs,
  onboarding,
  device,
  irrigation,
  breadcrumb,
  preferences: preferenceReducer,
  auditLogs,
  soilHealth: soilHealthReducer,
});

const rootReducer = (
  state: any,
  action: Action
): ReturnType<typeof appReducer> => {
  if (action.type === AppActions.RESET_STORE) {
    return appReducer(undefined, action);
  }

  return appReducer(state, action);
};

export default rootReducer;
