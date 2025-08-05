import { Injectable, Inject } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  DeviceEntity,
  CreateDeviceEntity,
  UpdateDeviceEntity,
} from '@farm/entity/farm.entity';
import { Deviceepository } from '@farm/repo/device.repo';
import { DEVICE_STATUS_DOWN } from '@shared/utils/event.constant';
import { AlertConfigService } from 'rule/alert-config.service';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { SYSTEM_GENERATED_DEVICE } from '@farm/utils/const';

@Injectable()
export class DeviceService {
  constructor(
    private readonly deviceRepo: Deviceepository,
    @Inject(CACHE_MANAGER) private deviceCache: Cache,
    private eventEmitter: EventEmitter2,
    private alertConfig: AlertConfigService,
  ) {}

  async addDevice(
    farmId: string,
    device: CreateDeviceEntity,
    currentUser?: ReqUser,
  ): Promise<DeviceEntity> {
    await this.deviceCache.set(device.deviceId, new Date());
    const result = this.deviceRepo.create(farmId, device);
    if (device.name !== SYSTEM_GENERATED_DEVICE && currentUser) {
      this.alertConfig.addDeviceDownAlertConfig(
        farmId,
        currentUser.organisationId as string,
        device.deviceId,
        currentUser.idUser as string,
      );
    }
    return result;
  }

  async updateDevice(
    farmId: string,
    device: UpdateDeviceEntity,
  ): Promise<DeviceEntity> {
    return this.deviceRepo.update(farmId, device);
  }

  async deleteDevice(farmId: string): Promise<void> {
    await this.deviceRepo.delete(farmId);
  }

  async getDevice(farmId: string): Promise<DeviceEntity> {
    return this.deviceRepo.findOne(farmId);
  }

  async getCustomerDevices(organisationId: string): Promise<DeviceEntity[]> {
    return this.deviceRepo.findCustomerDevices(organisationId);
  }

  async setDeviceCacheTimer(
    deviceId: string,
    farmId: string,
    organisationId: string,
  ): Promise<void> {
    const dvTimer:
      | {
          lastPacketTime: Date;
          timerId?: string;
        }
      | undefined = await this.deviceCache.get(deviceId);
    if (dvTimer && dvTimer.timerId) {
      clearTimeout(dvTimer?.timerId);
    }

    const timer = setTimeout(() => {
      this.eventEmitter.emit(DEVICE_STATUS_DOWN, {
        deviceId,
        organisationId,
        farmId,
      });
      this.deviceRepo.updateDeviceStatus(deviceId, 'down');
      clearTimeout(dvTimer?.timerId);
    }, 90000);

    const timerId = timer[Symbol.toPrimitive]();

    await this.deviceCache.set(deviceId, {
      lastPacketTime: new Date(),
      timerId: JSON.stringify(timerId),
    });
  }
}
