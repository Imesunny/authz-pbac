import { Injectable } from '@nestjs/common';
import { DosingContextParserStrategy } from './dosing.context.parser';
import { LoggerService } from '@shared/logger/logger';
import { DoseBootPayloadDTO } from '../dto/parser.dto';
import { ChirpStackService } from '@shared/chirp-stack/chirp.stack.client';
import { SensorDataV2Payload } from '@sensor/v2/entity/entity';
import { plainToInstance } from 'class-transformer';
import { DeviceV2Service } from '@farm/device/device.v2.service';
import { DeviceConfigurationService } from '@farm/device/device.config.service.v2';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DOSE_UPLINK_OPERATION } from '@shared/utils/event.constant';
import { DeviceConfigurationMapper } from '@farm/mapper/device.config.mapper.v2';
import { TimeZoneEnum } from '@farm/device/const';
import { getMongoID } from '@shared/database/mng-utils';
import { config } from 'process';

@Injectable()
export class DoseBootPayloadParser
  implements DosingContextParserStrategy<SensorDataV2Payload>
{
  private readonly logger = new LoggerService(DoseBootPayloadParser.name);

  constructor(
    private readonly chirpStack: ChirpStackService,
    private readonly deviceService: DeviceV2Service,
    private readonly deviceConfig: DeviceConfigurationService,
    private eventEmitter: EventEmitter2,
  ) {}

  async process(devV2Payload: SensorDataV2Payload): Promise<void> {
    this.logger.log(devV2Payload);

    const data = plainToInstance(DoseBootPayloadDTO, devV2Payload.object);
    const deviceDevEUI = devV2Payload.deviceInfo?.devEui;

    const device = await this.deviceService.getDeviceByDevEUI(deviceDevEUI);

    if (!device) {
      this.logger.log('device not found with dev EUI: ' + deviceDevEUI);
      return;
    }

    const deviceId = getMongoID(device._id);

    await this.deviceService.updateDeviceNetworkDetails(deviceId, {
      devEUI: device.networkDevice.devEUI,
      version: device.networkDevice.version,
      firmwareVersion: data.firmwareVersion,
      hardwareVersion: data.hardwareVersion,
      lastSeenAt: device.networkDevice.lastSeenAt,
    });

    const newConfig = await this.deviceConfig.updateDeviceConfig(deviceId, {
      preferences: {
        zone: TimeZoneEnum.IST,
      },
    });

    this.eventEmitter.emit(DOSE_UPLINK_OPERATION, {
      deviceId: deviceId,
      deviceConfig: DeviceConfigurationMapper.toDto(newConfig.config),
    });

    this.logger.log(
      'boot payload processed for device with dev EUI: ' + deviceDevEUI,
    );
    return;
  }
}
