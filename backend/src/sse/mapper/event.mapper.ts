import { PingPacketEvent, SensorDataEvent } from '@sse/event/sensor.event';
import { SqsMsgDto, EventType } from '@sensor/dto/sensor.dto';
import {
  DEVICE_STATUS_CHANGED,
  DOSE_UPLINK_OPERATION,
  DOWNLINK_COMMAND_STATE_UPDATED,
  DOWNLINK_QUEUE_ITEM,
} from '@shared/utils/event.constant';
import { DeviceConfigurationV2DTO } from '@farm/dto/device.config.dto.v2';
import { DownlinkCommandQueueItem } from '@shared/chirp-stack/chirp-stack-queue/entity/command.queueItem.entity';

import { DeviceV2DTO } from '@farm/dto/device.v2.dto';

export class EventMapper {
  static toSensorDataEvent(data: SqsMsgDto): SensorDataEvent {
    return {
      id: data.device?.id,
      type: EventType.parameters,
      data,
    };
  }

  static toPingPacketEvent(data: SqsMsgDto): PingPacketEvent {
    return {
      id: data.device?.id,
      type: EventType.CTRL_PING,
      data,
    };
  }

  static toDeviceHealthDown(diviceId: string) {
    return {
      id: diviceId,
      type: EventType.DEVICE_HEALTH_DOWN,
      data: { status: 'down' },
    };
  }

  static toDeviceUplinkOperation(data: {
    deviceId: string;
    deviceConfig: DeviceConfigurationV2DTO;
  }): {
    type: string;
    data: DeviceConfigurationV2DTO;
    deviceId: string;
  } {
    return {
      type: DOSE_UPLINK_OPERATION,
      data: data.deviceConfig,
      deviceId: data.deviceId,
    };
  }

  static toDownlinkQueueItemEvent(
    queueItem: DownlinkCommandQueueItem,
    deviceId: string,
    config?: DeviceConfigurationV2DTO,
  ): {
    type: string;
    data: {
      deviceId: string;
      queueItem: DownlinkCommandQueueItem;
      config: DeviceConfigurationV2DTO | {};
    };
  } {
    return {
      type: DOWNLINK_COMMAND_STATE_UPDATED,
      data: {
        deviceId: deviceId,
        queueItem,
        config: config ? config : {},
      },
    };
  }
  static toDeviceStatusEvent(data: { deviceId: string; device: DeviceV2DTO }) {
    return {
      id: data.deviceId,
      type: DEVICE_STATUS_CHANGED,
      data: data.device,
    };
  }
}
