import { FarmModule } from '@farm/farm.module';
import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { DeviceWorkflowController } from './device-workflow.controller';
import { StepSchema } from './step/entity/step.entity';
import { StepRepository } from './step/repo/step.repository';
import { StepController } from './step/step.controller';
import { StepService } from './step/step.service';
import { DeviceWorkflowRepository } from './repo/device-workflow.repo';
import { DeviceWorkflowService } from './device-workflow.service';
import { DeviceWorkflowSchema } from './entity/device-workflow.entity';
import { StepExecutorService } from './services/step-executor.service';
import { DeviceStatusDependency } from './services/dependencies/device-status.dependency';
import { ControlExecutionDependency } from './services/dependencies/control-execution.dependency';
import { AuditDependency } from './services/dependencies/audit.dependency';
import { SSENotificationDependency } from './services/dependencies/sse-notification.dependency';
import { DeviceAcknowledgmentDependency } from './services/dependencies/device-acknowledgment-dependency';
import { SSEReceiveNotificationDependency } from './services/dependencies/sse-receive-notification.dependency';
import { AuditReceiveDependency } from './services/dependencies/audit-receive.dependency';

@Module({
  imports: [
    forwardRef(() => FarmModule),
    MongooseModule.forFeature([
      { name: 'DeviceWorkflowStep', schema: StepSchema },
      { name: 'DeviceWorkflow', schema: DeviceWorkflowSchema },
    ]),
  ],
  controllers: [StepController, DeviceWorkflowController],
  providers: [
    StepService,
    StepRepository,
    DeviceWorkflowRepository,
    DeviceWorkflowService,
    MongooseQueryExecute,
    QueryBuilder,
    StepExecutorService,
    DeviceStatusDependency,
    ControlExecutionDependency,
    AuditDependency,
    SSENotificationDependency,
    DeviceAcknowledgmentDependency,
    SSEReceiveNotificationDependency,
    AuditReceiveDependency,
  ],
  exports: [
    StepService,
    StepRepository,
    DeviceWorkflowRepository,
    DeviceWorkflowService,
    MongooseQueryExecute,
    QueryBuilder,
    StepExecutorService,
  ],
})
export class DeviceWorkflowModule {}
