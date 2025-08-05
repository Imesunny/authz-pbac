import { all } from "redux-saga/effects";
import accountSaga from "./account/sagas";
import alerConfigSaga from "./alertConfigs/sagas";
import auditLogsSaga from "./auditLogs/sagas";
import breadcrumbSaga from "./breadcrumb/sagas";
import customerSaga from "./customer/sagas";
import dashboardSaga from "./dashboard/sagas";
import deviceSaga from "./device/sagas";
import farmSaga from "./farm/sagas";
import inventorySaga from "./inventory/sagas";
import irrigationSaga from "./irrigation/sagas";
import onboardingSaga from "./onboarding/sagas";
import organizationSaga from "./organization/sagas";
import polyhouseSaga from "./polyhouse/sagas";
import preferenceSaga from "./preferences/sagas";
import reservoirSaga from "./reservoir/sagas";
import saleSaga from "./sale/sagas";
import sessionSaga from "./session/sagas";
import soilHealthSaga from "./soilHealth/sagas";
import taskSaga from "./task/sagas";
import userSaga from "./user/sagas";
import workflowSaga from "./workflow/sagas";

export default function* rootSaga() {
  yield all([
    sessionSaga(),
    accountSaga(),
    userSaga(),
    farmSaga(),
    organizationSaga(),
    workflowSaga(),
    polyhouseSaga(),
    organizationSaga(),
    inventorySaga(),
    taskSaga(),
    reservoirSaga(),
    dashboardSaga(),
    customerSaga(),
    saleSaga(),
    alerConfigSaga(),
    onboardingSaga(),
    deviceSaga(),
    irrigationSaga(),
    breadcrumbSaga(),
    preferenceSaga(),
    auditLogsSaga(),
    soilHealthSaga(),
  ]);
}
