import { Injectable, Inject, Logger, forwardRef } from '@nestjs/common';
import { OnEvent, EventEmitter2 } from '@nestjs/event-emitter';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { SqsMsgDto } from '@sensor/dto/sensor.dto';
import {
  PING_PACKET_RECEIVED,
  DEVICE_STATUS_UP,
  SEND_DEVICE_UP_NOTIFICATION,
} from '@shared/utils/event.constant';
import { ParameterRepository } from '@sensor/repo/parameter.repository';
import { DeviceHealth } from '@sensor/dto/parameter.dto';
import { DeviceService } from '@farm/device/device.service';

@Injectable()
export class PingPacketProcessor {
  // private deviceHealthMap = new Map();
  constructor(
    private eventEmitter: EventEmitter2,
    private readonly repo: ParameterRepository,
    private readonly deviceService: DeviceService,
    @Inject(CACHE_MANAGER) private deviceCache: Cache,
  ) {}

  @OnEvent(PING_PACKET_RECEIVED)
  async handlePingPacketReceived(pingPacket: SqsMsgDto): Promise<void> {
    // this.deviceHealthMap.set(pingPacket.device.id, [Date.now(), pingPacket]);

    this.deviceService.setDeviceCacheTimer(
      pingPacket.device.id,
      pingPacket.farm.id,
      pingPacket.organisation.id,
    );

    this.repo.updateDeviceStatus(
      pingPacket.device.id,
      pingPacket.events[0].health.status,
      new Date(),
    );

    if (pingPacket.events[0].health.status === DeviceHealth.Up) {
      const dvTimer:
        | {
            lastPacketTime: Date;
            timerId?: string;
          }
        | undefined = await this.deviceCache.get(
        pingPacket.device.id + pingPacket.farm.id,
      );

      if (dvTimer && dvTimer.timerId) {
        clearTimeout(dvTimer?.timerId);
        this.eventEmitter.emit(SEND_DEVICE_UP_NOTIFICATION, {
          farmId: pingPacket.farm.id,
          organisationId: pingPacket.organisation.id,
          deviceId: pingPacket.device.id,
        });
      }
      this.eventEmitter.emit(DEVICE_STATUS_UP, pingPacket);
    }
  }

  // @Cron(CronExpression.EVERY_MINUTE)
  // async checkDeviceHealth() {
  //   const currentTime = Date.now();
  //   const downThreshold = 15 * 60 * 1000;

  //   for (const [deviceId, val] of this.deviceHealthMap) {
  //     const [lastReceivedTime, pingPacket] = val;
  //     if (currentTime - lastReceivedTime > downThreshold) {
  //       pingPacket.events[0].health.status = DeviceHealth.Down;

  //       pingPacket.device.id = deviceId;

  //       this.eventEmitter.emit(DEVICE_STATUS_DOWN, pingPacket);

  //       this.repo.updateDeviceStatus(
  //         deviceId,
  //         DeviceHealth.Down,
  //         new Date(lastReceivedTime),
  //       );
  //       this.deviceHealthMap.delete(deviceId);
  //     }
  //   }
  // }
}
