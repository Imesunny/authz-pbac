import {
  CreateDeviceConfigurationDto,
  DownlinkCommandsDTO,
} from '@farm/dto/device.config.dto.v2';

import {
  DeviceQueueItemDTO,
  DeviceQueuePayload,
} from '@shared/chirp-stack/chirp.stack.dto';
import { DosingCommandFactory } from '@shared/chirp-stack/chirp.stack.encoder';
import { ChirpStackMapper } from '@shared/chirp-stack/chirp.stack.mapper';

export class DownlinkContext {
  protected config: CreateDeviceConfigurationDto;
  protected devEUI: string;
  constructor(devEUI: string) {
    this.devEUI = devEUI;
  }

  public encode(configs: DownlinkCommandsDTO): DeviceQueueItemDTO[] {
    const downlinks: DeviceQueueItemDTO[] = [];
    (Object.keys(configs) as Array<keyof DownlinkCommandsDTO>).forEach(
      (key) => {
        const config = configs[key];
        if (!config) return;
        for (const command of config) {
          const commandFactory = new DosingCommandFactory();
          const cmd = commandFactory.createCommand(key);
          const payload = cmd.encode(command);
          const deviceQueueItem = new DeviceQueueItemDTO();
          deviceQueueItem.payload = ChirpStackMapper.toDeviceQueueItemDTO(
            payload,
            this.devEUI,
          );
          deviceQueueItem.control = command.control;
          deviceQueueItem.config = command.config;
          downlinks.push(deviceQueueItem);
        }
      },
    );
    return downlinks;
  }
}
