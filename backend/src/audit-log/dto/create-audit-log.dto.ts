export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  READ = 'READ',
  LOGIN = 'LOGIN',
  FAILED = 'FAILED',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  EXECUTE = 'EXECUTE',
}

export class CreateAuditLogDto {
  entityName: string;
  entityId: string;
  action: AuditAction;
  metadata?: Record<string, any>;
  performedBy: string;
}
