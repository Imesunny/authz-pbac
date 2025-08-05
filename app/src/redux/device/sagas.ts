import { all, call, cancel, put, select, takeEvery } from "redux-saga/effects";
import { createAction, runEffect } from "@/utilities/actionUtility";
import { SagaAction } from "@/types/redux";
import DeviceActions from "./action";
import DevicesEffects from "./effects";
import { resultHasError } from "@/utilities/onError";
import ErrorModel from "@/models/error/errorModel";
import DeviceSelectors from "./deviceSelectors";
import { successToast } from "@/utilities/toast";
import { router } from "@/routes";

function* REQUEST_DEVICES(action: SagaAction): Generator {
  const devices = yield select(DeviceSelectors.SelectDevices);
  if (!devices || action.payload)
    yield call(runEffect, action, DevicesEffects.getDevices);
}
function* REQUEST_DEVICE_WORKFLOW_STEPS(action: SagaAction): Generator {
  yield call(runEffect, action, DevicesEffects.getDeviceWorkflowsSteps);
}
function* REQUEST_DEVICE_WORKFLOWS(action: SagaAction): Generator {
  yield call(
    runEffect,
    action,
    DevicesEffects.getDeviceWorkflows,
    action.payload
  );
}
function* ADD_DEVICE_WORKFLOW(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DevicesEffects.addDeviceWorkflow,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
  successToast("Device workflow added successfully");
  router.navigate(-1);
}

function* RUN_DEVICE_WORKFLOW(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DevicesEffects.runDeviceWorkflow,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
  successToast("Device workflow started successfully");
}
function* RUN_DEVICE_WORKFLOW_REVERSE(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DevicesEffects.runDeviceWorkflowReverse,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
  successToast("Device workflow started successfully");
}

function* RUN_DEFAULT_DEVICE_WORKFLOW(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DevicesEffects.runDefaultDeviceWorkflow,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
  successToast("Device workflow started successfully");
}

function* UPDATE_DEVICE_WORKFLOW(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DevicesEffects.updateDeviceWorkflow,
    action.payload.payload,
    action.payload.workflowId
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
  successToast("Device workflow updated successfully");
  router.navigate(-1);
}

function* UPDATE_DEVICE_CONFIG(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DevicesEffects.updateDeviceConfig,
    action.payload.deviceId,
    action.payload.value
  );
  if (resultHasError(result as ErrorModel)) yield cancel();

  yield put(createAction(DeviceActions.REQUEST_DEVICE_CONFIG_FINISHED, result));

  if (action.payload?.callAfterRequestSucess)
    action.payload.callAfterRequestSucess();
}

function* REQUEST_DEVICE_CONFIG(action: SagaAction) {
  yield call(runEffect, action, DevicesEffects.getDeviceConfig, action.payload);
}

function* CONFIGURE_GPIO_PIN(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DevicesEffects.configureGPIO,
    action.payload.values
  );
  if (resultHasError(result as ErrorModel)) yield cancel();

  // yield put(createAction(DeviceActions.CONFIGURE_GPIO_PIN_FINISHED, result));

  if (action.payload?.callAfterRequestSucess)
    action.payload.callAfterRequestSucess(result);
}

function* REQUEST_RULES(action: SagaAction) {
  yield call(runEffect, action, DevicesEffects.getRules);
}

function* REQUEST_DEVICE_WORKFLOW_STATUS(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DevicesEffects.requestDeviceWorkflowStatus,
    action.payload
  );
}

function* ADD_RULES(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DevicesEffects.addRules,
    action.payload.value
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  if (action.payload?.callAfterRequestSuccess)
    action.payload.callAfterRequestSuccess();
}

function* UPDATE_RULES(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DevicesEffects.updateRule,
    action.payload.ruleId,
    action.payload.value
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  if (action.payload?.callAfterRequestSuccess)
    action.payload.callAfterRequestSuccess();
}

function* DELETE_RULES(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DevicesEffects.deleteRule,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  yield put(DeviceActions.deleteRuleLocally(action.payload));
}

export default function* rootSaga() {
  yield all([
    takeEvery(DeviceActions.REQUEST_DEVICES, REQUEST_DEVICES),
    takeEvery(DeviceActions.UPDATE_DEVICE_CONFIG, UPDATE_DEVICE_CONFIG),
    takeEvery(DeviceActions.REQUEST_DEVICE_CONFIG, REQUEST_DEVICE_CONFIG),
    takeEvery(DeviceActions.CONFIGURE_GPIO_PIN, CONFIGURE_GPIO_PIN),

    takeEvery(DeviceActions.ADD_RULES, ADD_RULES),
    takeEvery(DeviceActions.UPDATE_RULES, UPDATE_RULES),
    takeEvery(DeviceActions.DELETE_RULES, DELETE_RULES),
    takeEvery(DeviceActions.REQUEST_RULES, REQUEST_RULES),
    takeEvery(
      DeviceActions.REQUEST_DEVICE_WORKFLOW_STEPS,
      REQUEST_DEVICE_WORKFLOW_STEPS
    ),
    takeEvery(DeviceActions.ADD_DEVICE_WORKFLOW, ADD_DEVICE_WORKFLOW),
    takeEvery(DeviceActions.UPDATE_DEVICE_WORKFLOW, UPDATE_DEVICE_WORKFLOW),
    takeEvery(DeviceActions.REQUEST_DEVICE_WORKFLOWS, REQUEST_DEVICE_WORKFLOWS),
    takeEvery(DeviceActions.RUN_DEVICE_WORKFLOW, RUN_DEVICE_WORKFLOW),
    takeEvery(
      DeviceActions.RUN_DEVICE_WORKFLOW_REVERSE,
      RUN_DEVICE_WORKFLOW_REVERSE
    ),
    takeEvery(
      DeviceActions.RUN_DEFAULT_DEVICE_WORKFLOW,
      RUN_DEFAULT_DEVICE_WORKFLOW
    ),
    takeEvery(
      DeviceActions.REQUEST_DEVICE_WORKFLOW_STATUS,
      REQUEST_DEVICE_WORKFLOW_STATUS
    ),
  ]);
}
