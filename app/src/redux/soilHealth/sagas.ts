import { SagaAction } from "@/types/redux";
import { runEffect } from "@/utilities/actionUtility";
import { all, call, takeEvery } from "redux-saga/effects";
import SoilHealthActions from "./actions";
import SoilHealthEffects from "./effects";

function* REQUEST_SOIL_HEALTH_TEST_ORDERS(action: SagaAction): Generator {
  yield call(
    runEffect,
    action,
    SoilHealthEffects.requestSoilHealthTestOrders,
    action.payload
  );
}

function* REQUEST_SOIL_HEALTH_TEST_DETAILS(action: SagaAction): Generator {
  yield call(
    runEffect,
    action,
    SoilHealthEffects.requestSoilHealthTestDetails,
    action.payload
  );
}

export default function* rootSaga(): Generator {
  yield all([
    takeEvery(
      SoilHealthActions.REQUEST_SOIL_HEALTH_TEST_ORDERS,
      REQUEST_SOIL_HEALTH_TEST_ORDERS
    ),
    takeEvery(
      SoilHealthActions.REQUEST_SOIL_HEALTH_TEST_DETAILS,
      REQUEST_SOIL_HEALTH_TEST_DETAILS
    ),
  ]);
}
