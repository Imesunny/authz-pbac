import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  StepContext,
  StepDependency,
} from '../../interfaces/step-dependencies.interface';
import { DEVICE_WORKFLOW_STATUS } from '@shared/utils/event.constant';
import { ControlService } from '@farm/device/control.service';
import { ControlsMapper } from '@farm/mapper/contols.mapper';
import { StepState } from 'device-workflow/step/dto/step.dto';

@Injectable()
export class SSEReceiveNotificationDependency implements StepDependency {
  name = 'SSEReceiveNotification';
  order = 5;

  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly controlService: ControlService,
  ) {}

  async execute(context: StepContext): Promise<void> {
    const control = await this.controlService.getControlById(context.controlId);

    if (control) {
      control.active = context?.state === StepState.ON;

      await this.controlService.updateControlById(
        context.controlId,
        ControlsMapper.fromControlEntityToUpdateControlDTO(control),
        false,
      );
    }

    this.eventEmitter.emit(DEVICE_WORKFLOW_STATUS, {
      controlId: context.controlId,
      state: 'SUCCESS',
      workflowId: context.workflowId,
      controlState: context?.state,
    });
  }
}
