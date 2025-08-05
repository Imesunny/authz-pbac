import { Injectable } from '@nestjs/common';
import { DosingContextParserStrategy } from './dosing.context.parser';
import { LoggerService } from '@shared/logger/logger';
import { SensorDataV2Payload } from '@sensor/v2/entity/entity';
import { DeviceV2Service } from '@farm/device/device.v2.service';
import { DeviceConfigurationService } from '@farm/device/device.config.service.v2';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DOSE_UPLINK_OPERATION } from '@shared/utils/event.constant';
import { DeviceConfigurationMapper } from '@farm/mapper/device.config.mapper.v2';

@Injectable()
export class DoseParamPayloadParser
  implements DosingContextParserStrategy<SensorDataV2Payload>
{
  private readonly logger = new LoggerService(DoseParamPayloadParser.name);

  constructor(
    private readonly deviceService: DeviceV2Service,
    private readonly deviceConfig: DeviceConfigurationService,
    private eventEmitter: EventEmitter2,
  ) {}

  async process(devV2Payload: SensorDataV2Payload): Promise<void> {
    this.logger.log(devV2Payload);

    // const data = plainToInstance(DoseDataPayloadDTO, devV2Payload.objectJSON);
    const deviceId = devV2Payload.deviceInfo?.devEui;

    const device = await this.deviceService.getDeviceByDevEUI(deviceId);

    if (!device) {
      this.logger.log('device not found with dev EUI: ' + deviceId);
      return;
    }

    const deviceConfig = await this.deviceConfig.getDeviceConfig(device.id);

    if (!deviceConfig) {
      this.logger.log('device config not found for boot payload: ' + device.id);
    }

    this.eventEmitter.emit(
      DOSE_UPLINK_OPERATION,
      DeviceConfigurationMapper.toDto(deviceConfig),
    );

    this.logger.log(
      'heartbeat payload processed for device with dev EUI: ' + deviceId,
    );
    return;
  }
}
