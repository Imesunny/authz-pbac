import routePaths from "@/config/routePaths";
import ErrorModel from "@/models/error/errorModel";
import { router } from "@/routes";
import { getTranslation } from "@/translation/i18n";
import { SagaAction } from "@/types/redux";
import { runEffect } from "@/utilities/actionUtility";
import { resultHasError } from "@/utilities/onError";
import { successToast } from "@/utilities/toast";
import { all, call, cancel, put, takeEvery } from "redux-saga/effects";
import CustomerActions from "./actions";
import CustomerEffects from "./effects";

function* REQUEST_CUSTOMER(action: SagaAction): Generator {
  yield call(runEffect, action, CustomerEffects.requestCustomer);
}

function* CREATE_CUSTOMER(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    CustomerEffects.createCustomer,
    action.payload,
    action.payload.id
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  successToast(getTranslation("customer.customerCreateSuccessfully"));
  yield put(CustomerActions.requestCustomer());
  router.navigate(routePaths.customers);
}

function* UPDATE_CUSTOMER(action: SagaAction): Generator {
  const data = { ...action.payload };
  delete data.id;

  const result = yield call(
    runEffect,
    action,
    CustomerEffects.updateCustomer,
    data.payload,
    action.payload.id
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  if (action.payload.onModalClose) {
    action.payload.onModalClose();
  }

  yield put(CustomerActions.updateCustomerLocally(result));

  successToast(getTranslation("customer.customerUpdateSuccessfully"));
}

function* DELETE_CUSTOMER(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    CustomerEffects.deleteCustomer,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  yield put(CustomerActions.deleteCustomerLocally(action.payload));

  successToast(getTranslation("customer.customerDeleteSuccessfully"));
}

export default function* rootSaga(): Generator {
  yield all([
    takeEvery(CustomerActions.REQUEST_CUSTOMER, REQUEST_CUSTOMER),
    takeEvery(CustomerActions.CREATE_CUSTOMER, CREATE_CUSTOMER),
    takeEvery(CustomerActions.UPDATE_CUSTOMER, UPDATE_CUSTOMER),
    takeEvery(CustomerActions.DELETE_CUSTOMER, DELETE_CUSTOMER),
  ]);
}
