import { Injectable } from '@nestjs/common';
import { DosingContextParserStrategy } from './dosing.context.parser';
import { LoggerService } from '@shared/logger/logger';
import { SensorDataV2Payload } from '@sensor/v2/entity/entity';
import { DeviceV2Service } from '@farm/device/device.v2.service';
import { DeviceConfigurationService } from '@farm/device/device.config.service.v2';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DeviceConfigurationMapper } from '@farm/mapper/device.config.mapper.v2';
import { DOSE_UPLINK_OPERATION } from '@shared/utils/event.constant';
import { getMongoID } from '@shared/database/mng-utils';
import { DoseAlarmPayloadDTO } from '../dto/parser.dto';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class DoseAlarmPayloadParser
  implements DosingContextParserStrategy<SensorDataV2Payload>
{
  private readonly logger = new LoggerService(DoseAlarmPayloadParser.name);

  constructor(
    private readonly deviceService: DeviceV2Service,
    private readonly deviceConfig: DeviceConfigurationService,

    private eventEmitter: EventEmitter2,
  ) {}

  async process(devV2Payload: SensorDataV2Payload): Promise<void> {
    this.logger.log(devV2Payload);

    const data = plainToInstance(DoseAlarmPayloadDTO, devV2Payload.object);
    const deviceDevEUI = devV2Payload.deviceInfo?.devEui;

    const device = await this.deviceService.getDeviceByDevEUI(deviceDevEUI);

    if (!device) {
      this.logger.log('device not found with dev EUI: ' + deviceDevEUI);
      return;
    }

    const deviceId = getMongoID(device._id);

    const alarmDTO =
      DeviceConfigurationMapper.doseUplinkAlarmToDeviceAlarmConfigDTO(data);

    const newConfig = await this.deviceConfig.updateDeviceConfig(deviceId, {
      alarms: alarmDTO,
    });

    this.eventEmitter.emit(
      DOSE_UPLINK_OPERATION,
      DeviceConfigurationMapper.toDto(newConfig.config),
    );

    this.logger.log(
      'alarm payload processed for device with dev EUI: ' + deviceDevEUI,
    );
    return;
  }
}
