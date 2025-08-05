import { DeviceV2Service } from '@farm/device/device.v2.service';
import { NetworkDeviceStatus } from '@farm/dto/device.v2.dto';
import { Injectable } from '@nestjs/common';
import {
  StepContext,
  StepDependency,
} from 'device-workflow/interfaces/step-dependencies.interface';

@Injectable()
export class DeviceStatusDependency implements StepDependency {
  constructor(private readonly deviceService: DeviceV2Service) {}

  name = 'DeviceStatus';
  order = 1;

  async execute(context: StepContext): Promise<void> {
    const device = await this.deviceService.getDevice(context.deviceId);

    if (device?.networkDevice?.status === NetworkDeviceStatus.OFFLINE) {
      throw new Error(`Device is offline`);
    }
  }
}
