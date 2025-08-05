import { SagaAction } from "@/types/redux";
import { all, call, cancel, put, select, takeEvery } from "redux-saga/effects";
import AlertConfigActions from "./action";
import { Alert, AlertConfig } from "@/pages/alertConfigs/types";
import ErrorModel from "@/models/error/errorModel";
import { runEffect } from "@/utilities/actionUtility";
import AlertConfigsEffects from "./effects";
import { resultHasError } from "@/utilities/onError";
import { successToast } from "@/utilities/toast";
import FarmSelectors from "../farm/farmSelectors";
import { getTranslation } from "@/translation/i18n";
import { createWarningNotification } from "@/utilities/notifications";
import AlertConfigsSelectors from "./selectors";

function* ADD_ALERT_CONFIG(action: SagaAction) {
  const { payload } = action;
  const result: AlertConfig | ErrorModel = yield call(
    runEffect,
    action,
    AlertConfigsEffects.addAlertConfig,
    payload
  );

  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }

  successToast(getTranslation("alertConfig.successMessage"));
}

function* REQUEST_ALERT_CONFIGS(action: SagaAction) {
  const currentFarmId: string = yield select(
    FarmSelectors.SelectSelectedFarmId
  );
  const result: AlertConfig[] | ErrorModel = yield call(
    runEffect,
    action,
    AlertConfigsEffects.getAlertConfigs,
    currentFarmId
  );

  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }
}
function* FETCH_ALERTS(action: SagaAction) {
  const currentFarmId: string = yield select(
    FarmSelectors.SelectSelectedFarmId
  );
  const result: AlertConfig[] | ErrorModel = yield call(
    runEffect,
    action,
    AlertConfigsEffects.getAlerts,
    currentFarmId,
    action.payload.skip,
    action.payload.take
  );

  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }
}

function* ADD_ALERT(action: SagaAction) {
  const currentFarmId: string = yield select(
    FarmSelectors.SelectSelectedFarmId
  );
  const alert: Alert = action.payload;
  const alertConfigs: AlertConfig = yield select((state) =>
    AlertConfigsSelectors.selectAlertConfigById(state, alert.alertConfigId)
  );
  if (alert.farmId === currentFarmId) {
    const title = `Alert from ${alertConfigs.name}`;
    createWarningNotification(title, alert.message);
    yield put(AlertConfigActions.setAlertIsActive(true));
  } else yield cancel();
}
function* UPDATE_ALERT_CONFIG(action: SagaAction) {
  const { payload } = action;
  const result: AlertConfig | ErrorModel = yield call(
    runEffect,
    action,
    AlertConfigsEffects.updateAlertConfig,
    payload
  );

  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }
}

function* DELETE_ALERT_CONFIG(action: SagaAction) {
  const { payload } = action;
  const result: AlertConfig | ErrorModel = yield call(
    runEffect,
    action,
    AlertConfigsEffects.deleteAlertConfig,
    payload
  );

  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }

  successToast(getTranslation("alertConfig.deleteMessage"));
}
export default function* rootSaga() {
  yield all([
    takeEvery(AlertConfigActions.ADD_ALERT_CONFIG, ADD_ALERT_CONFIG),
    takeEvery(AlertConfigActions.REQUEST_ALERT_CONFIGS, REQUEST_ALERT_CONFIGS),
    takeEvery(AlertConfigActions.UPDATE_ALERT_CONFIG, UPDATE_ALERT_CONFIG),
    takeEvery(AlertConfigActions.DELETE_ALERT_CONFIG, DELETE_ALERT_CONFIG),
    takeEvery(AlertConfigActions.FETCH_ALERTS, FETCH_ALERTS),
    takeEvery(AlertConfigActions.ADD_ALERT, ADD_ALERT),
  ]);
}
