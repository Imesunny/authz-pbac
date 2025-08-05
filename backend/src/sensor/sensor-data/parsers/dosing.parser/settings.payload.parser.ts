/* eslint-disable */
import { Injectable } from '@nestjs/common';
import { DosingContextParserStrategy } from './dosing.context.parser';
import { LoggerService } from '@shared/logger/logger';
import { SensorDataV2Payload } from '@sensor/v2/entity/entity';
import { DeviceV2Service } from '@farm/device/device.v2.service';
import { DeviceConfigurationService } from '@farm/device/device.config.service.v2';
import { base64ToHex } from '@sensor/v2/const';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DOSE_UPLINK_OPERATION } from '@shared/utils/event.constant';
import { DeviceConfigurationMapper } from '@farm/mapper/device.config.mapper.v2';
import { getMongoID } from '@shared/database/mng-utils';
import {
  AlarmMenuPayloadDTO,
  CalibrationMenuPayloadDTO,
  ConfigureMenuPayloadDTO,
  DoseSettingsPayloadDTO,
  DosingMenuPayloadDTO,
  DosingSettingsPayloadDTO,
  GpioSettingsPayloadDTO,
  ScreenLockSettingsPayloadDTO,
  TaskCompletePayloadDTO,
} from '../dto/parser.dto';
import { plainToInstance } from 'class-transformer';
import { CreateDeviceConfigurationDto } from '@farm/dto/device.config.dto.v2';
import { CreateControlDTO } from '@farm/dto/control.dto';
import { GPIOKeys } from '@farm/dto/const';
import { ControlService } from '@farm/device/control.service';

const MENU_MAPPER_CONFIG = {
  DOSING: {
    dto: DosingMenuPayloadDTO,
    mapper: DeviceConfigurationMapper.dosingUplinkingMenuToDeviceConfigDTO,
  },
  CALIBRATION: {
    dto: CalibrationMenuPayloadDTO,
    mapper: DeviceConfigurationMapper.calibrationUplinkingMenuToDeviceConfigDTO,
  },
  ALARM: {
    dto: AlarmMenuPayloadDTO,
    mapper: DeviceConfigurationMapper.alarmUplinkingMenuToDeviceConfigDTO,
  },
  GPIO: {
    dto: GpioSettingsPayloadDTO,
    mapper: DeviceConfigurationMapper.GpioUplinkingMenuToDeviceConfigDTO,
  },
  CONFIGURE: {
    dto: ConfigureMenuPayloadDTO,
    mapper: DeviceConfigurationMapper.configureUplinkingMenuToDeviceConfigDTO,
  },
  DOSING_MENU: {
    dto: DosingSettingsPayloadDTO,
    mapper:
      DeviceConfigurationMapper.doseSettingsUplinkingMenuToDeviceConfigDTO,
  },
  SCREEN_LOCK_SETTINGS: {
    dto: ScreenLockSettingsPayloadDTO,
    mapper:
      DeviceConfigurationMapper.screenLockSettingUplinkingMenuToDeviceConfigDTO,
  },
  TASK: {
    dto: TaskCompletePayloadDTO,
    mapper:
      DeviceConfigurationMapper.taskCompleteUplinkingMenuToDeviceConfigDTO,
  },
};

@Injectable()
export class DoseSettingsPayloadParser
  implements DosingContextParserStrategy<SensorDataV2Payload>
{
  private readonly logger = new LoggerService(DoseSettingsPayloadParser.name);

  constructor(
    private readonly deviceService: DeviceV2Service,
    private readonly deviceConfig: DeviceConfigurationService,
    private eventEmitter: EventEmitter2,
    private readonly deviceConfigService: DeviceConfigurationService,
    private readonly controlService: ControlService,
  ) {}

  async process(devV2Payload: SensorDataV2Payload): Promise<void> {
    this.logger.log(devV2Payload);

    const devEUIID = devV2Payload.deviceInfo?.devEui;

    const device = await this.deviceService.getDeviceByDevEUI(devEUIID);

    if (!device) {
      this.logger.log('device not found with dev EUI: ' + devEUIID);
      return;
    }

    const deviceId = getMongoID(device._id);

    const objectData = devV2Payload.object;

    const menuKey = objectData.menu as keyof typeof MENU_MAPPER_CONFIG;
    const menuConfig = MENU_MAPPER_CONFIG[menuKey];

    if (!menuConfig) {
      this.logger.warn(`No mapping found for menu key: ${menuKey}`);
      return;
    }

    const data: any = plainToInstance(menuConfig.dto as any, objectData);

    if (Array.isArray(data)) {
      this.logger.error('Unexpected array returned from plainToInstance');
      return;
    }

    // Convert DTO to device configuration
    const updateConfig: CreateDeviceConfigurationDto | CreateControlDTO =
      menuConfig.mapper(data);

    if (updateConfig instanceof CreateControlDTO) {
      const deviceConfig = await this.deviceConfigService.getDeviceConfig(
        deviceId,
      );

      const controlId =
        deviceConfig.gpios?.[
          updateConfig.gpio as GPIOKeys
        ]?.control?._id.toHexString();

      if (controlId) {
        const updatedControl = await this.controlService.updateControlById(
          controlId,
          {
            control: {
              ...updateConfig,

              deviceId: deviceId,
              controlId: controlId,
              componentId: updateConfig.componentId,
            },
            schedule: {
              startTime: updateConfig.startTime as string,
              endTime: updateConfig.endTime as string,
            },
          },
          false,
        );
      } else {
        const createdControl = await this.controlService.createControl(
          {
            control: {
              ...updateConfig,
              deviceId: deviceId,
            },
            schedule: {
              startTime: updateConfig.startTime as string,
              endTime: updateConfig.endTime as string,
            },
          },
          false,
        );
      }

      const newConfig = await this.deviceConfigService.getDeviceConfig(
        deviceId,
      );

      this.eventEmitter.emit(DOSE_UPLINK_OPERATION, {
        deviceId: deviceId,
        deviceConfig: DeviceConfigurationMapper.toDto(newConfig),
      });

      return;
    }

    const newConfig = await this.deviceConfig.updateDeviceConfig(
      deviceId,
      updateConfig as CreateDeviceConfigurationDto,
      false,
    );

    this.eventEmitter.emit(DOSE_UPLINK_OPERATION, {
      deviceId: deviceId,
      deviceConfig: DeviceConfigurationMapper.toDto(newConfig.config),
    });

    this.logger.log(
      'settings payload processed for device with dev EUI: ' + devEUIID,
    );
    return;
  }
}
