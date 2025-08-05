import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  StepContext,
  StepDependency,
} from '../../interfaces/step-dependencies.interface';
import { DEVICE_WORKFLOW_STATUS } from '@shared/utils/event.constant';

@Injectable()
export class SSENotificationDependency implements StepDependency {
  name = 'SSENotification';
  order = 4;

  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(context: StepContext): Promise<void> {
    this.eventEmitter.emit(DEVICE_WORKFLOW_STATUS, {
      controlId: context.controlId,
      state: 'RUNNING',
      workflowId: context.workflowId,
    });
  }
}
