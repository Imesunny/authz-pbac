import { BaseModel } from "sjs-base-model";

class AuditLogModel extends BaseModel {
  id = "";

  entityName = "";

  entityId = "";

  action = "";

  metadata = {};

  performedBy = "";

  performedAt = null;

  constructor(data: Partial<AuditLogModel>) {
    super();
    this.update(data);
  }
}

export default AuditLogModel;
