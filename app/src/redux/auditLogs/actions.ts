import { createAction } from "@/utilities/actionUtility";

const AuditLogsActions = {
  REQUEST_AUDIT_LOGS: "auditLog/REQUEST_AUDIT_LOGS",
  REQUEST_AUDIT_LOGS_FINISHED: "auditLog/REQUEST_AUDIT_LOGS_FINISHED",
  RESET_AUDIT_LOGS: "auditLog/RESET_AUDIT_LOGS",

  requestAuditLogs(entityId: string) {
    return createAction(this.REQUEST_AUDIT_LOGS, entityId);
  },
  resetAuditLogs() {
    return createAction(this.RESET_AUDIT_LOGS);
  },
};
export default AuditLogsActions;
