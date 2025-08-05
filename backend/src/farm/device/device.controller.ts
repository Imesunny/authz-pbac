import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { DeviceService } from '@farm/device/device.service';
import { CreateDeviceDto, UpdateDeviceDto } from '@farm/dto/farm.dto';
import { DeviceEntity } from '@farm/entity/farm.entity';
import { FarmMapper } from '@farm/mapper/farm.mapper';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { CurrentUser } from '@shared/userContext/user.decorator';

@Controller('farms')
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @Get('user/devices')
  @HttpCode(HttpStatus.OK)
  async getCustomerDevices(
    @CurrentUser() currentUser: ReqUser,
  ): Promise<DeviceEntity[]> {
    return this.deviceService.getCustomerDevices(currentUser.organisationId);
  }

  @Post(':farmId/devices')
  @HttpCode(HttpStatus.CREATED)
  async addDevice(
    @Param('farmId') farmId: string,
    @Body() device: CreateDeviceDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<DeviceEntity> {
    return this.deviceService.addDevice(
      farmId,
      FarmMapper.toDeviceEntity(device),
      currentUser,
    );
  }

  @Put(':farmId/devices')
  @HttpCode(HttpStatus.CREATED)
  async updateDevice(
    @Param('farmId') farmId: string,
    @Body() device: UpdateDeviceDto,
  ): Promise<DeviceEntity> {
    return this.deviceService.updateDevice(farmId, device);
  }

  @Delete(':farmId/devices')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteDevice(@Param('farmId') farmId: string): Promise<void> {
    this.deviceService.deleteDevice(farmId);
  }

  @Get(':farmId/devices')
  @HttpCode(HttpStatus.OK)
  async getDevice(@Param('farmId') farmId: string): Promise<DeviceEntity> {
    return this.deviceService.getDevice(farmId);
  }
}
