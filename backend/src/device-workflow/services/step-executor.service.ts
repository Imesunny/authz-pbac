import { Injectable } from '@nestjs/common';
import {
  StepContext,
  StepDependency,
  StepResult,
} from '../interfaces/step-dependencies.interface';
import { ControlExecutionDependency } from './dependencies/control-execution.dependency';
import { DeviceStatusDependency } from './dependencies/device-status.dependency';
import { AuditDependency } from './dependencies/audit.dependency';
import { SSENotificationDependency } from './dependencies/sse-notification.dependency';
import { DeviceAcknowledgmentDependency } from './dependencies/device-acknowledgment-dependency';
import { AuditReceiveDependency } from './dependencies/audit-receive.dependency';
import { SSEReceiveNotificationDependency } from './dependencies/sse-receive-notification.dependency';
@Injectable()
export class StepExecutorService {
  private readonly dependencyMap: Map<string, StepDependency>;

  constructor(
    private readonly deviceStatusDep: DeviceStatusDependency,
    private readonly ControlExecutionDep: ControlExecutionDependency,
    private readonly auditDep: AuditDependency,
    private readonly sseNotificationDep: SSENotificationDependency,
    private readonly auditReceiveDep: AuditReceiveDependency,
    private readonly sseReceiveNotificationDep: SSEReceiveNotificationDependency,
    private readonly deviceAckDep: DeviceAcknowledgmentDependency,
  ) {
    this.dependencyMap = new Map<string, StepDependency>([
      ['DEVICE_STATUS', deviceStatusDep],
      ['AUDIT', auditDep],
      ['SSE_NOTIFICATION', sseNotificationDep],
      ['DEVICE_ACK', deviceAckDep],
      ['AUDIT_RECEIVE', auditReceiveDep],
      ['SSE_RECEIVE_NOTIFICATION', sseReceiveNotificationDep],
    ]);
  }

  async executeStep(context: StepContext): Promise<StepResult> {
    const errors: Array<{
      dependencyLabel: string;
      type: string;
      message: string;
      error: any;
      required: boolean;
    }> = [];

    try {
      const beforeDeps = (context.dependencies || [])
        .filter((dep) => dep.type === 'BEFORE')
        .map((dep) => ({
          dependency: this.dependencyMap.get(dep.label),
          config: dep,
        }))
        .filter((item) => item.dependency);

      const afterDeps = (context.dependencies || [])
        .filter((dep) => dep.type === 'AFTER')
        .map((dep) => ({
          dependency: this.dependencyMap.get(dep.label),
          config: dep,
        }))
        .filter((item) => item.dependency);

      for (const { dependency, config } of beforeDeps) {
        try {
          await dependency?.execute(context);
        } catch (error) {
          const errorInfo = {
            dependencyLabel: config.label,
            type: 'BEFORE',
            message: `${dependency?.name} failed: ${error.message}`,
            error,
            required: config.required,
            success: false,
          };

          errors.push(errorInfo);

          if (config.required) {
            throw errorInfo;
          }
        }
      }
      let queueItemId = null;
      try {
        queueItemId = await this.ControlExecutionDep.execute(context);

        if (queueItemId) {
          context.queueItemId = queueItemId;
        }
      } catch (error) {
        const errorInfo = {
          dependencyLabel: 'CONTROL_EXECUTION',
          type: 'MAIN',
          message: `Control execution failed: ${error.message}`,
          error,
          required: true,
          success: false,
        };

        errors.push(errorInfo);
        throw errorInfo;
      }

      for (const { dependency, config } of afterDeps) {
        try {
          await dependency?.execute(context);
        } catch (error) {
          const errorInfo = {
            dependencyLabel: config.label,
            type: 'AFTER',
            message: `${dependency?.name} failed: ${error.message}`,
            error,
            required: config.required,
            success: false,
          };

          errors.push(errorInfo);

          if (config.required) {
            throw errorInfo;
          }
        }
      }

      if (errors.length > 0) {
        return {
          success: true,
          message: 'Step executed with non-required dependency failures',
          partialErrors: errors.filter((e) => !e.required),
          warnings: errors.map((e) => e.message),
        };
      }

      return {
        success: true,
        message: 'Step executed successfully',
        queueItemId,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Step execution failed',
        error,
        dependencyErrors: errors,
      };
    }
  }
}
