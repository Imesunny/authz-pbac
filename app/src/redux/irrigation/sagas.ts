// import ErrorModel from "@/models/error/errorModel";
import { SagaAction } from "@/types/redux";
import { runEffect } from "@/utilities/actionUtility";
// import { resultHasError } from "@/utilities/onError";
import { all, call, cancel, put, takeEvery } from "redux-saga/effects";
import IrrigationActions from "./action";
import IrrigationEffects from "./effects";
import { resultHasError } from "@/utilities/onError";
import ErrorModel from "@/models/error/errorModel";

function* REQUEST_SENSORS(action: SagaAction): Generator {
  const results = yield all(
    action.payload.map((zoneId: string) =>
      call(runEffect, action, IrrigationEffects.getSensors, zoneId)
    )
  );

  // Create an object mapping zoneIds to their sensor data, only if result is an array
  const sensorDataByZone = action.payload.reduce(
    (acc: Record<string, any>, zoneId: string, index: number) => {
      if (Array.isArray(results[index])) {
        acc[zoneId] = results[index];
      }
      return acc;
    },
    {}
  );

  yield put(IrrigationActions.setSensorLocally(sensorDataByZone));

  //   if (resultHasError(result as ErrorModel)) {
  //     yield cancel();
  //   }
}
function* REQUEST_DEVICES_WITH_SENSORS(action: SagaAction): Generator {
  const results = yield all(
    action.payload.map((deviceId: string) =>
      call(runEffect, action, IrrigationEffects.getDeviceWithSensors, deviceId)
    )
  );

  // Create an object mapping zoneIds to their sensor data, only if result is an array
  const deviceDataByDevices = action.payload.reduce(
    (acc: Record<string, any>, deviceId: string, index: number) => {
      if (results[index].id === deviceId) {
        acc[deviceId] = results[index];
      }
      return acc;
    },
    {}
  );

  yield put(
    IrrigationActions.setDevicesWithSensorsLocally(deviceDataByDevices)
  );

  //   if (resultHasError(result as ErrorModel)) {
  //     yield cancel();
  //   }
}

function* REQUEST_POLYHOUSES(action: SagaAction): Generator {
  const results = yield call(
    runEffect,
    action,
    IrrigationEffects.getPolyhouses
  );

  const polyhouses: any = {};

  results.forEach((polyhouse: any) => {
    polyhouses[polyhouse.polyhouseId] = polyhouse;
  });

  yield put(IrrigationActions.setPolyhousesLocally(polyhouses));
}

function* REQUEST_ZONES_DETAILS(action: SagaAction): Generator {
  const results = yield all(
    action.payload.map(
      (zone: { polyhouseId: string; zoneId: string; farmId: string }) =>
        call(
          runEffect,
          action,
          IrrigationEffects.getZoneDetails,
          zone.polyhouseId,
          zone.zoneId,
          zone.farmId
        )
    )
  );

  // Create an object mapping zoneIds to their sensor data, only if result is an array
  const zoneDetails = action.payload.reduce(
    (acc: Record<string, any>, zone: { zoneId: string }, index: number) => {
      if (results[index].zoneId === zone.zoneId) {
        acc[zone.zoneId] = results[index];
      }
      return acc;
    },
    {}
  );

  yield put(IrrigationActions.setZonesDetailsLocally(zoneDetails));

  //   if (resultHasError(result as ErrorModel)) {
  //     yield cancel();
  //   }
}

function* REQUEST_IRRIGATION(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    IrrigationEffects.getIrrigationPrediction,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
}
export default function* rootSaga() {
  yield all([
    takeEvery(IrrigationActions.REQUEST_SENSORS, REQUEST_SENSORS),
    takeEvery(
      IrrigationActions.REQUEST_DEVICES_WITH_SENSORS,
      REQUEST_DEVICES_WITH_SENSORS
    ),
    takeEvery(IrrigationActions.REQUEST_ZONES_DETAILS, REQUEST_ZONES_DETAILS),
    takeEvery(IrrigationActions.REQUEST_POLYHOUSES, REQUEST_POLYHOUSES),
    takeEvery(IrrigationActions.REQUEST_IRRIGATION, REQUEST_IRRIGATION),
  ]);
}
