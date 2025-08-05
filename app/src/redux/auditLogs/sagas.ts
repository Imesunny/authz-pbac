import { SagaAction } from "@/types/redux";
import { runEffect } from "@/utilities/actionUtility";
import { all, call, takeEvery } from "redux-saga/effects";
import AuditLogsActions from "./actions";
import AuditLogsEffects from "./effects";

function* REQUEST_AUDIT_LOGS(action: SagaAction): Generator {
  yield call(
    runEffect,
    action,
    AuditLogsEffects.requestAuditLogs,
    action.payload
  );
}

export default function* rootSaga(): Generator {
  yield all([
    takeEvery(AuditLogsActions.REQUEST_AUDIT_LOGS, REQUEST_AUDIT_LOGS),
  ]);
}
