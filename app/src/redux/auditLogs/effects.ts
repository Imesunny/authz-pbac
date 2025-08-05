import api from "@/utilities/api";
import { getToModel } from "@/utilities/effectUtility";
import AuditLogModel from "./models/auditLogModel";

export default class AuditLogsEffects {
  static requestAuditLogs(entityId: string) {
    return getToModel(
      AuditLogModel,
      api.AUDIT_LOGS.replace(":entityId", entityId)
    );
  }
}
