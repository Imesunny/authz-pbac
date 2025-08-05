import { Injectable } from '@nestjs/common';
import {
  StepContext,
  StepDependency,
} from '../../interfaces/step-dependencies.interface';
import { AuditLogService } from 'audit-log/audit-log.service';
import { AuditAction } from 'audit-log/dto/create-audit-log.dto';

@Injectable()
export class AuditDependency implements StepDependency {
  name = 'Audit';
  order = 3;

  constructor(private readonly auditLogService: AuditLogService) {}

  async execute(context: StepContext): Promise<void> {
    await this.auditLogService.emit(
      'device-workflow-steps',
      AuditAction.EXECUTE,
      {
        workflowId: context.workflowId,
        controlId: context.controlId,
        state: context.state,
        id: context.workflowId,
        message: `Workflow Step executed`,
      },
    );
  }
}
