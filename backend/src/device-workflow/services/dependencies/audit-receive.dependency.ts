import { Injectable } from '@nestjs/common';
import {
  StepContext,
  StepDependency,
} from '../../interfaces/step-dependencies.interface';
import { AuditLogService } from 'audit-log/audit-log.service';
import { AuditAction } from 'audit-log/dto/create-audit-log.dto';

@Injectable()
export class AuditReceiveDependency implements StepDependency {
  name = 'Audit Receive';
  order = 4;

  constructor(private readonly auditLogService: AuditLogService) {}

  async execute(context: StepContext): Promise<void> {
    await this.auditLogService.emit(
      'device-workflow-steps',
      AuditAction.SUCCESS,
      {
        workflowId: context.workflowId,
        controlId: context.controlId,
        state: context.state,
        deviceId: context.deviceId,
        farmId: context.farmId,
        id: context.stepId,
        message: `Workflow Step successfully executed`,
      },
    );
  }
}
