import { all, call, cancel, put, takeEvery } from "redux-saga/effects";
import { createAction, runEffect } from "@/utilities/actionUtility";
import { SagaAction } from "@/types/redux";
import OnboardingActions from "./action";
import OnboardingEffects from "./effects";
import { resultHasError } from "@/utilities/onError";
import ErrorModel from "@/models/error/errorModel";
import DeviceActions from "../device/action";

function* REQUEST_DEVICES(action: SagaAction) {
  yield call(runEffect, action, OnboardingEffects.getDevices, action.payload);
}

function* UPDATE_GPIO_PIN(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    OnboardingEffects.updateDeviceConfig,
    action.payload.deviceId,
    action.payload.pins
  );

  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }

  yield put(createAction(OnboardingActions.UPDATE_GPIO_PIN_FINISHED, result));

  action.payload.onStepUpdate();
}

function* UPDATE_GPIO(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    OnboardingEffects.updateGpioPin,
    action.payload.controlId,
    action.payload.values
  );
  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }

  // if (result.queueItems.length === 0) {
  if (action.payload.onStepUpdate) action.payload.onStepUpdate(result.control);

  // yield put(
  //   createAction(OnboardingActions.UPDATE_GPIO_FINISHED, result)
  // );

  // } else {
  yield put(DeviceActions.updateQueueItems(result.queueItems));
  // }
}

function* REQUEST_DEVICE(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    OnboardingEffects.getDevice,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }

  yield put(OnboardingActions.setSelectedDevice(result));
}

function* VERIFY_QR(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    OnboardingEffects.verifyQR,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }

  // router.navigate(routePaths.onboarding);
  yield put(OnboardingActions.setIsVerifyQR(true));
}

function* VERIFICATION_DEVICE_CONNECTION(action: SagaAction) {
  yield call(runEffect, action, OnboardingEffects.getDevices);
}

function* REQUEST_UPDATE_DEVICE_DETAILS(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    OnboardingEffects.deviceDetailsUpdate,
    action.payload.values,
    action.payload.deviceId
  );

  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }

  action.payload.onStepUpdate();
}

function* REQUEST_ASSIGN_DEVICE_LOCATION(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    OnboardingEffects.assignDeviceLocation,
    action.payload.values,
    action.payload.deviceId,
    action.payload.action
  );

  if (resultHasError(result as ErrorModel)) {
    yield cancel();
  }

  action.payload.onStepUpdate();
}

export default function* rootSaga() {
  yield all([
    takeEvery(OnboardingActions.REQUEST_DEVICES, REQUEST_DEVICES),
    takeEvery(OnboardingActions.REQUEST_DEVICE, REQUEST_DEVICE),
    takeEvery(OnboardingActions.VERIFY_QR, VERIFY_QR),
    takeEvery(
      OnboardingActions.VERIFICATION_DEVICE_CONNECTION,
      VERIFICATION_DEVICE_CONNECTION
    ),
    takeEvery(
      OnboardingActions.REQUEST_UPDATE_DEVICE_DETAILS,
      REQUEST_UPDATE_DEVICE_DETAILS
    ),
    takeEvery(
      OnboardingActions.REQUEST_ASSIGN_DEVICE_LOCATION,
      REQUEST_ASSIGN_DEVICE_LOCATION
    ),

    takeEvery(OnboardingActions.UPDATE_GPIO_PIN, UPDATE_GPIO_PIN),

    takeEvery(OnboardingActions.UPDATE_GPIO, UPDATE_GPIO),
  ]);
}
