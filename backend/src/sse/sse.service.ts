import { Injectable, MessageEvent } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';
import { OnEvent } from '@nestjs/event-emitter';
import {
  PING_PACKET_RECEIVED,
  DEVICE_STATUS_DOWN,
  SEND_ALERT_NOTIFICATION,
  DOSE_UPLINK_OPERATION,
  SENSOR_DATA_UPDATED,
  DEVICE_STATUS_CHANGED,
  DOWNLINK_COMMAND_STATE_UPDATED,
  DEVICE_WORKFLOW_STATUS,
} from '@shared/utils/event.constant';
import { SqsMsgDto } from '@sensor/dto/sensor.dto';
import { EventMapper } from '@sse/mapper/event.mapper';
import { DeviceStatusEventData } from '@sse/dto/sensor.data.dto';
import { DeviceConfigurationV2DTO } from '@farm/dto/device.config.dto.v2';
import { DownlinkCommandQueueItem } from '@shared/chirp-stack/chirp-stack-queue/entity/command.queueItem.entity';
import { DeviceV2DTO } from '@farm/dto/device.v2.dto';

@Injectable()
export class SseService {
  private eventSubject = new Subject<MessageEvent>();

  @OnEvent(DEVICE_STATUS_DOWN)
  handleDeviceHealthEvent(message: DeviceStatusEventData) {
    const event = EventMapper.toDeviceHealthDown(message.deviceId);

    this.pushEvent({ data: { event } });
  }

  @OnEvent(PING_PACKET_RECEIVED)
  handlePingPacketEvent(message: SqsMsgDto) {
    const event = EventMapper.toPingPacketEvent(message);

    this.pushEvent({ data: { event } });
  }

  @OnEvent(DOSE_UPLINK_OPERATION)
  handleDosingDownlinkOperation(message: {
    deviceId: string;
    deviceConfig: DeviceConfigurationV2DTO;
  }) {
    console.log('event fired for config dto: ');
    const event = EventMapper.toDeviceUplinkOperation(message);
    this.pushEvent({ data: { event } });
  }

  @OnEvent(SENSOR_DATA_UPDATED)
  handleSensorDataEvent(message: SqsMsgDto) {
    const event = EventMapper.toSensorDataEvent(message);

    this.pushEvent({ data: { event } });
  }

  @OnEvent(DOWNLINK_COMMAND_STATE_UPDATED)
  handleDownlinkQueueItemEvent(paload: {
    queueItem: DownlinkCommandQueueItem;
    deviceId: string;
    config?: DeviceConfigurationV2DTO;
  }) {
    const event = EventMapper.toDownlinkQueueItemEvent(
      paload.queueItem,
      paload.deviceId,
      paload.config,
    );

    this.pushEvent({ data: { event } });
  }
  @OnEvent(SEND_ALERT_NOTIFICATION)
  handleAlertNotificationEvent(alert: any) {
    this.pushEvent({
      data: {
        event: {
          id: alert.id,
          type: 'alert',
          data: alert,
        },
      },
    });
  }

  @OnEvent(DEVICE_STATUS_CHANGED)
  handleDeviceStatusEvent(message: { deviceId: string; device: DeviceV2DTO }) {
    const event = EventMapper.toDeviceStatusEvent(message);

    this.pushEvent({ data: { event } });
  }

  @OnEvent(DEVICE_WORKFLOW_STATUS)
  handleTestingEvent(logItem: any) {
    this.pushEvent({
      data: { event: { type: DEVICE_WORKFLOW_STATUS, data: logItem } },
    });
  }

  pushEvent(event: MessageEvent) {
    this.eventSubject.next(event);
  }

  sse(): Observable<MessageEvent> {
    return this.eventSubject.asObservable();
  }
}
