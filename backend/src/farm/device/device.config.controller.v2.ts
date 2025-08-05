import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Logger,
  Patch,
} from '@nestjs/common';
import { DeviceConfigurationService } from './device.config.service.v2';
import { CreateDeviceConfigurationDto } from '@farm/dto/device.config.dto.v2';
import { DeviceConfigurationMapper } from '@farm/mapper/device.config.mapper.v2';
import { NotFoundHTTPException } from '@shared/error/error';

@Controller('/devices/:deviceId/config')
export class DeviceConfigurationController {
  constructor(
    private readonly deviceConfigService: DeviceConfigurationService,
  ) {}

  @Post()
  async createConfig(
    @Body() configData: CreateDeviceConfigurationDto,
    @Param('deviceId') deviceId: string,
  ) {
    Logger.log('data for config', JSON.stringify(configData));

    const createdEntity = await this.deviceConfigService.createDeviceConfig(
      configData,
      deviceId,
    );

    return DeviceConfigurationMapper.toDto(createdEntity);
  }

  @Get()
  async getConfig(@Param('deviceId') deviceId: string) {
    const entity = await this.deviceConfigService.getDeviceConfig(deviceId);

    if (!entity) {
      throw NotFoundHTTPException('device configuration not found');
    }

    return DeviceConfigurationMapper.toDto(entity);
  }

  @Patch()
  async updateConfig(
    @Param('deviceId') deviceId: string,
    @Body() updateData: CreateDeviceConfigurationDto,
  ) {
    const result = await this.deviceConfigService.updateDeviceConfig(
      deviceId,
      updateData,
    );

    return DeviceConfigurationMapper.toDto(
      result.config,
      result.queueItems,
      result.errors,
    );
  }

  @Delete()
  async deleteConfig(@Param('deviceId') deviceId: string) {
    return this.deviceConfigService.deleteDeviceConfig(deviceId);
  }
}
