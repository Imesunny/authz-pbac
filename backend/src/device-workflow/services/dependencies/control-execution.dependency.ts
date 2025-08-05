import { DeviceV2Service } from '@farm/device/device.v2.service';
import { ControlRepository } from '@farm/device/repo/control.repo';
import { DownlinkContext } from '@farm/device/strategies/dowlink.context';
import { ControlDocument } from '@farm/entity/controls.entity';
import { ControlsMapper } from '@farm/mapper/contols.mapper';
import { Injectable } from '@nestjs/common';
import { ChirpStackService } from '@shared/chirp-stack/chirp.stack.client';
import { StepState } from 'device-workflow/step/dto/step.dto';
import {
  StepContext,
  StepDependency,
} from '../../interfaces/step-dependencies.interface';

@Injectable()
export class ControlExecutionDependency implements StepDependency {
  name = 'ControlExecution';
  order = 2;

  constructor(
    private readonly deviceService: DeviceV2Service,
    private readonly controlRepo: ControlRepository,
    private readonly chirpStack: ChirpStackService,
  ) {}

  async execute(context: StepContext): Promise<string> {
    const control = await this.controlRepo.getControlById(
      context.controlId as string,
    );

    const device = await this.deviceService.getDevice(
      context.deviceId as string,
    );

    const devEUI = device.networkDevice.devEUI;

    const updatedControl = {
      ...control,
      active: context?.state === StepState.ON ? true : false,
    } as ControlDocument;

    const newControl: any = { ...updatedControl };
    delete newControl?.componentId;

    const downlinkId = Math.floor(1000 + Math.random() * 9000).toString();

    context.downlinkId = downlinkId;

    const payloads = ControlsMapper.fromUpdateControlToDownlinkCommand(
      {
        control: newControl,
      },
      undefined,
      updatedControl,
      downlinkId,
    );

    const downlinkContext = new DownlinkContext(devEUI as string);
    const downlink = downlinkContext?.encode(payloads)[0];

    const queueItemId = await this.chirpStack.enqueueDownlink(
      devEUI as string,
      downlink.payload,
    );

    return queueItemId;
  }
}
