import { SagaAction } from "@/types/redux";
import { runEffect } from "@/utilities/actionUtility";
import { all, call, cancel, put, select, takeEvery } from "redux-saga/effects";
import SaleActions from "./actions";
import SaleEffects from "./effects";
import { resultHasError } from "@/utilities/onError";
import ErrorModel from "@/models/error/errorModel";
import { successToast } from "@/utilities/toast";
import { getTranslation } from "@/translation/i18n";
import { router } from "@/routes";
import routePaths from "@/config/routePaths";
import FarmSelectors from "../farm/farmSelectors";
import { SaleOrderStatus } from "@/pages/sales/type";

function* REQUEST_SALE(action: SagaAction): Generator {
  const farmId = yield select(FarmSelectors.SelectSelectedFarmId);

  yield call(runEffect, action, SaleEffects.requestSale, farmId);
}

function* CREATE_SALE(action: SagaAction): Generator {
  const farmId = yield select(FarmSelectors.SelectSelectedFarmId);

  const result = yield call(
    runEffect,
    action,
    SaleEffects.createSale,
    action.payload,
    farmId
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  successToast(getTranslation("sale.saleCreateSuccessfully"));
  yield put(SaleActions.requestSale());
  router.navigate(routePaths.sales);
}

function* UPDATE_SALE(action: SagaAction): Generator {
  const data = { ...action.payload };
  delete data.id;

  const farmId = yield select(FarmSelectors.SelectSelectedFarmId);

  const result = yield call(
    runEffect,
    action,
    SaleEffects.updateSale,
    data.payload,
    action.payload.id,
    farmId
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  if (action.payload.onModalClose) {
    action.payload.onModalClose();
  }

  yield put(SaleActions.updateSaleLocally(result));

  successToast(getTranslation("sale.saleUpdateSuccessfully"));
}

function* DELETE_SALE(action: SagaAction): Generator {
  const farmId = yield select(FarmSelectors.SelectSelectedFarmId);

  const result = yield call(
    runEffect,
    action,
    SaleEffects.deleteSale,
    action.payload,
    farmId
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  yield put(SaleActions.deleteSaleLocally(action.payload));

  successToast(getTranslation("sale.saleDeleteSuccessfully"));
}

function* CONVERT_SALE(action: SagaAction): Generator {
  const farmId = yield select(FarmSelectors.SelectSelectedFarmId);

  const result = yield call(
    runEffect,
    action,
    SaleEffects.requestSaleConvert,
    action.payload.id,
    farmId
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  yield put(
    SaleActions.updateSaleLocally({
      ...action.payload,
      status: SaleOrderStatus.CLOSED,
    })
  );

  successToast(getTranslation("sale.saleClosedSuccessfully"));
}

function* SALE_INVOICE_DETAILS(action: SagaAction): Generator {
  const farmId = yield select(FarmSelectors.SelectSelectedFarmId);

  yield call(
    runEffect,
    action,
    SaleEffects.requestSaleInvoiceDetails,
    action.payload,
    farmId
  );
}

function* UPDATE_SALE_INVOICE_DETAILS(action: SagaAction): Generator {
  const farmId = yield select(FarmSelectors.SelectSelectedFarmId);

  const result = yield call(
    runEffect,
    action,
    SaleEffects.updateSaleInvoiceDetails,
    action.payload,
    farmId
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  successToast(getTranslation("sale.saleInvoiceUpdated"));

  yield put(SaleActions.getSaleInvoiceDetails(action.payload.id));

  router.navigate(
    routePaths.salesInvoiceDetails.replace(":saleId", action.payload.id)
  );
}

export default function* rootSaga(): Generator {
  yield all([
    takeEvery(SaleActions.REQUEST_SALE, REQUEST_SALE),
    takeEvery(SaleActions.CREATE_SALE, CREATE_SALE),
    takeEvery(SaleActions.UPDATE_SALE, UPDATE_SALE),
    takeEvery(SaleActions.DELETE_SALE, DELETE_SALE),
    takeEvery(SaleActions.CONVERT_SALE, CONVERT_SALE),
    takeEvery(SaleActions.SALE_INVOICE_DETAILS, SALE_INVOICE_DETAILS),
    takeEvery(
      SaleActions.UPDATE_SALE_INVOICE_DETAILS,
      UPDATE_SALE_INVOICE_DETAILS
    ),
  ]);
}
