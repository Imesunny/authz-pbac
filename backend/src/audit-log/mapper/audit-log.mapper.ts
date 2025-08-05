import { AuditLogResponseDto } from 'audit-log/dto/audit-log-response.dto';
import { AuditLog, AuditLogDocument } from 'audit-log/entity/audit-log.entity';

export class AuditLogMapper {
  static toResponseDto(doc: AuditLogDocument): AuditLogResponseDto {
    return {
      id: doc._id.toString(),
      entityName: doc.entityName,
      entityId: doc.entityId,
      action: doc.action,
      metadata: doc.metadata,
      performedBy: doc.performedBy,
      performedAt: doc.performedAt,
    };
  }
}
