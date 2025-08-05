import { Controller, Get, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { DeviceV2Service } from '@farm/device/device.v2.service';
import { DeviceMapper } from '@farm/mapper/device.v2.mapper';
import { InValidMongoId } from '@shared/database/mng.pipe';
import { DeviceConfigurationService } from './device.config.service.v2';
import { DeviceConfigurationMapper } from '@farm/mapper/device.config.mapper.v2';

@Controller({ version: '3', path: 'farms/:farmId' })
export class FarmDeviceV2Controller {
  constructor(
    private readonly deviceV2Service: DeviceV2Service,
    private readonly deviceConfigService: DeviceConfigurationService,
  ) {}

  @Get('devices')
  @HttpCode(HttpStatus.OK)
  async getDevices(@Param('farmId') farmId: string) {
    const deviceList = await this.deviceV2Service.getDevicesByFarmId(farmId);

    const dtos = DeviceMapper.toDeviceDTOs(deviceList);

    for (const dto of dtos) {
      const deviceConfig = await this.deviceConfigService.getDeviceConfig(
        dto.id,
      );
      if (deviceConfig) {
        dto.settings = DeviceConfigurationMapper.toDto(deviceConfig);
      }
    }

    return dtos;
  }

  @Get('devices/:id')
  @HttpCode(HttpStatus.OK)
  async getDevice(@Param('id', InValidMongoId) deviceId: string) {
    const deviceEntity = await this.deviceV2Service.getDevice(deviceId);

    return DeviceMapper.toDeviceV2DeviceDTO(deviceEntity);
  }
}
