import BaseReducer from "@/utilities/baseReducer";
import AuditLogsActions from "./actions";

export const initialState = {
  auditLogs: [],
};

export default BaseReducer(
  initialState,
  {
    [AuditLogsActions.REQUEST_AUDIT_LOGS_FINISHED](state, action) {
      return {
        ...state,
        auditLogs: Array.isArray(action.payload) ? action.payload : [],
      };
    },
    [AuditLogsActions.RESET_AUDIT_LOGS](state) {
      return { ...state, auditLogs: [] };
    },
  },
  false
);
