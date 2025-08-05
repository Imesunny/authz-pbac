export class AuditLogResponseDto {
  id: string;
  entityName: string;
  entityId: string;
  action: string;
  metadata: Record<string, any>;
  performedBy: string;
  performedAt: Date;
}
