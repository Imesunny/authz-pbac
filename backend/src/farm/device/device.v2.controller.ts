import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  Patch,
  Query,
} from '@nestjs/common';
import {
  AllowUnauthorizedRequest,
  AllowWithoutOrganisationIdHeaderRequest,
} from '@auth/const';
import { DeviceV2Service } from '@farm/device/device.v2.service';
import { QRService } from '@farm/device/qr.code.service';
import { BadRequestHTTPException, NotFoundHTTPException } from '@error/error';
import {
  AssignFarmToDeviceDTO,
  CreateDeviceV2DTO,
  CreateDevicesBundleDTO,
  UpdateDeviceV2DTO,
} from '@farm/dto/device.v2.dto';
import { DeviceMapper } from '@farm/mapper/device.v2.mapper';
import { InValidMongoId } from '@shared/database/mng.pipe';
import { DeviceConfigurationService } from './device.config.service.v2';
import { Public } from '@auth/decorators/public.decorator';

const farmOnboardAction = 'onboard-farm';
const sensorOnboardAction = 'onboard-sensor';

@Controller()
export class DeviceV2Controller {
  constructor(
    private readonly deviceV2Service: DeviceV2Service,
    private readonly deviceConfigService: DeviceConfigurationService,
    private readonly qrService: QRService,
  ) {}

  @Post('devices')
  @HttpCode(HttpStatus.CREATED)
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  async createDevice(@Body() device: CreateDeviceV2DTO) {
    const deviceEntity = await this.deviceV2Service.createDevice(
      DeviceMapper.toDeviceV2Entity(device),
      device.activationKey,
    );

    return DeviceMapper.toDeviceV2DeviceDTO(deviceEntity);
  }

  @Get('devices')
  @HttpCode(HttpStatus.CREATED)
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  async getDevices() {
    const deviceList = await this.deviceV2Service.getDevices();

    return DeviceMapper.toDeviceDTOs(deviceList);
  }

  @Get('devices/:id')
  @HttpCode(HttpStatus.CREATED)
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  async getDevice(
    @Param('id', InValidMongoId) deviceId: string,
    @Query('include') include: string,
  ) {
    const deviceEntity = await this.deviceV2Service.getDevice(
      deviceId,
      include,
    );

    return deviceEntity;
  }

  @Patch('devices/:id')
  @HttpCode(HttpStatus.CREATED)
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  async updateDevice(
    @Body() device: UpdateDeviceV2DTO,
    @Param('id', InValidMongoId) deviceId: string,
  ) {
    const updateDevEntity = DeviceMapper.toUpdateDeviceV2Entity(device);

    const devEntity = await this.deviceV2Service.updateDevice(
      deviceId,
      updateDevEntity,
    );

    return DeviceMapper.toDeviceV2DeviceDTO(devEntity);
  }

  @Put('devices/:id')
  @HttpCode(HttpStatus.CREATED)
  async assignFarmToDevice(
    @Body() assignDeviceDto: AssignFarmToDeviceDTO,
    @Param('id', InValidMongoId) deviceId: string,
    @Query('action') action: string,
  ) {
    if (action === farmOnboardAction) {
      const entity = await this.deviceV2Service.assignDeviceToFarm(
        deviceId,
        assignDeviceDto,
      );

      return DeviceMapper.toDeviceV2DeviceDTO(entity);
    }

    if (action === sensorOnboardAction) {
      if (!assignDeviceDto.polyhouseId && !assignDeviceDto.zoneId) {
        throw BadRequestHTTPException(
          'polyhouse or zone is required for device sensor onboarding',
        );
      }
      const entity = await this.deviceV2Service.setZoneToDevice(
        deviceId,
        assignDeviceDto,
      );

      return DeviceMapper.toDeviceV2DeviceDTO(entity);
    }
  }

  @Post('/bundles')
  @HttpCode(HttpStatus.OK)
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  async generateBundleQR(@Body() body: CreateDevicesBundleDTO) {
    return await this.deviceV2Service.getDevicesByIds(body);
  }

  @Get('/bundles/:bundleId/devices')
  @HttpCode(HttpStatus.OK)
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  async getBundleDevices(@Param('bundleId', InValidMongoId) id: string) {
    const bundle = await this.deviceV2Service.getBundleDevices(id);

    return DeviceMapper.toGetBundleResponse(bundle);
  }

  @Get('/bundles/:bundleId/validate/:hash')
  @HttpCode(HttpStatus.OK)
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  async verifyBundle(
    @Param('hash') hash: string,
    @Param('bundleId') bundleId: string,
  ) {
    const device = await this.deviceV2Service.getDeviceById(bundleId);

    if (!device) {
      throw NotFoundHTTPException(
        'devices bundle not found with id: ' + bundleId,
      );
    }

    const validate = this.qrService.verifyQRCode(hash, {
      bundleId: bundleId,
      deviceIds: device.deviceIds,
      customerId: 'customer-id-will-here',
    });

    if (!validate.isValid) {
      throw BadRequestHTTPException('qr code is not valid');
    }

    return {
      ok: true,
    };
  }
}
