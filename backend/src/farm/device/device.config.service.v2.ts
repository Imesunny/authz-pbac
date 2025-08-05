import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { DeviceConfigurationRepository } from './repo/device.config.repo.v2';
import {
  DeviceConfigurationDocument,
  DeviceConfigurationWithControls,
} from '@farm/entity/device.config.entity.v2';
import { CreateDeviceConfigurationDto } from '@farm/dto/device.config.dto.v2';
import { DeviceConfigurationMapper } from '@farm/mapper/device.config.mapper.v2';
import { DeviceV2Service } from './device.v2.service';
import { ChirpStackService } from '@shared/chirp-stack/chirp.stack.client';
import { ControlsMapper } from '@farm/mapper/contols.mapper';
import { ControlService } from './control.service';
import { DownlinkCommandQueueItem } from '@shared/chirp-stack/chirp-stack-queue/entity/command.queueItem.entity';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import {
  DOWNLINK_COMMAND_STATE_UPDATED,
  DOWNLINK_QUEUE_ITEM,
  COMMIT_CONFIGURATION,
} from '@shared/utils/event.constant';
import { getMongoID } from '@shared/database/mng-utils';

@Injectable()
export class DeviceConfigurationService {
  constructor(
    private readonly deviceConfigRepo: DeviceConfigurationRepository,
    @Inject(forwardRef(() => DeviceV2Service))
    private readonly deviceService: DeviceV2Service,
    private readonly chirpStack: ChirpStackService,
    @Inject(forwardRef(() => ControlService))
    private readonly controlService: ControlService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async createDeviceConfig(
    data: CreateDeviceConfigurationDto,
    deviceId: string,
  ): Promise<DeviceConfigurationWithControls> {
    const updateEntity = DeviceConfigurationMapper.toEntity(data, deviceId);
    const controls = ControlsMapper.fromGPIOsDTOToControlEnties(data.gpios);
    const controlEntities = await this.controlService.createControls(controls);
    updateEntity.gpios = ControlsMapper.fromControlEntitiesToGPIOs(
      controlEntities,
      updateEntity.gpios,
    );
    return this.deviceConfigRepo.createConfig(updateEntity);
  }

  async getDeviceConfig(
    deviceId: string,
  ): Promise<DeviceConfigurationWithControls> {
    return this.deviceConfigRepo.getConfigByDeviceId(deviceId);
  }

  async updateDeviceConfig(
    deviceId: string,
    updateData: CreateDeviceConfigurationDto,
    withDownlink: boolean = true,
  ): Promise<{
    config: DeviceConfigurationWithControls;
    queueItems: DownlinkCommandQueueItem[];
    errors: Error[];
  }> {
    const device = await this.deviceService.getDevice(deviceId);
    const updateEntity = DeviceConfigurationMapper.toEntity(
      updateData,
      deviceId,
    );

    const deviceConfig = await this.deviceConfigRepo.getConfigByDeviceId(
      deviceId,
    );

    if (!deviceConfig) {
      await this.createDeviceConfig(updateData, deviceId);
    }

    let res: any;
    if (withDownlink) {
      res = await this.chirpStack.enqueueDownlinks(
        device.networkDevice.devEUI as string,
        DeviceConfigurationMapper.fromCreateDeviceConfigToDownlinkCommandsDTO(
          updateData,
          device.type,
        ),
      );
    }

    const result = await this.deviceConfigRepo.updateConfigByDeviceId(
      deviceId,
      updateEntity,
    );

    return {
      config: result,
      queueItems: res?.queueItems || [],
      errors: res?.errors || [],
    };
  }

  async deleteDeviceConfig(
    deviceId: string,
  ): Promise<DeviceConfigurationDocument | null> {
    return this.deviceConfigRepo.deleteConfig(deviceId);
  }

  @OnEvent(DOWNLINK_QUEUE_ITEM)
  async handleDownlinkQueueItemEvent(
    queueItem: DownlinkCommandQueueItem,
  ): Promise<void> {
    const device = await this.deviceService.getDeviceByDevEUI(queueItem.devEUI);
    const deviceConfig = await this.deviceConfigRepo.getConfigByDeviceId(
      getMongoID(device._id),
    );

    this.eventEmitter.emit(DOWNLINK_COMMAND_STATE_UPDATED, {
      queueItem,
      deviceId: getMongoID(device._id),
      config: DeviceConfigurationMapper.toDto(deviceConfig),
    });
  }

  @OnEvent(COMMIT_CONFIGURATION)
  async handleRollbackConfiguration(
    queueItem: DownlinkCommandQueueItem,
  ): Promise<void> {
    //TODO: add for configuration also
    if (queueItem.metadata?.control) {
      const updatedControl = await this.controlService.updateControlById(
        queueItem.metadata.control._id as string,
        ControlsMapper.fromControlEntityToUpdateControlDTO(
          queueItem.metadata.control,
        ),
        false,
      );
    }

    const device = await this.deviceService.getDeviceByDevEUI(queueItem.devEUI);
    const deviceConfig = await this.deviceConfigRepo.getConfigByDeviceId(
      getMongoID(device._id),
    );

    this.eventEmitter.emit(DOWNLINK_COMMAND_STATE_UPDATED, {
      queueItem,
      deviceId: getMongoID(device._id),
      config: DeviceConfigurationMapper.toDto(deviceConfig),
    });
  }
}
