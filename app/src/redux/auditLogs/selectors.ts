import { RootState } from "../store";

class AuditLogsSelectors {
  public static SelectAuditLogs(state: RootState) {
    return state?.auditLogs?.auditLogs;
  }
}

export default AuditLogsSelectors;
