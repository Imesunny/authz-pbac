import { CreateDeviceDto } from '@farm/dto/farm.dto';
import { generateUniqueId } from '@shared/utils/utils';
import {
  DEFAULT_DEVICE_DESCRIPTION,
  SYSTEM_GENERATED_DEVICE,
} from '../utils/const';
import {
  AggregateDeviceV2Entity,
  CreateDeviceV2Entity,
  DeviceV2Entity,
  GetBundleWithDevicesEntity,
  UpdateDeviceV2Entity,
} from '@farm/entity/device.v2.entity';
import {
  CreateDeviceV2DTO,
  DeviceV2DTO,
  GetBundleResponse,
  NetworkDeviceStatus,
  UpdateDeviceV2DTO,
} from '@farm/dto/device.v2.dto';
import {
  getDateFromMongoDate,
  getMongoID,
  getMongoIDs,
} from '@shared/database/mng-utils';
import { SensorResponseDto } from '@sensor/dto/sensor.dto';

export class DeviceMapper {
  static toDeviceEntity(device: CreateDeviceDto) {
    return {
      ...device,
      deviceId: generateUniqueId('dv'),
    };
  }

  static toDefaultDeviceEntity() {
    return {
      deviceId: generateUniqueId('dv'),
      name: SYSTEM_GENERATED_DEVICE,
      description: DEFAULT_DEVICE_DESCRIPTION,
    };
  }

  static toDeviceV2Entity(dto: CreateDeviceV2DTO): CreateDeviceV2Entity {
    const device = new CreateDeviceV2Entity();
    device.location = dto.location;
    device.deviceName = dto.deviceName;
    device.description = dto.description;
    device.version = dto.version;
    device.status = dto.status;
    device.skus = dto.skus;
    device.type = dto.type;
    device.organisationId = dto.organisationId;
    device.networkDevice = {
      devEUI: dto.networkDevice.devEUI,
      version: dto.networkDevice.version,
      firmwareVersion: dto.networkDevice.version
        ? dto.networkDevice.version
        : '',
      hardwareVersion: dto.networkDevice.hardwareVersion
        ? dto.networkDevice.hardwareVersion
        : '',
      joinEUI: dto.networkDevice.joinEUI ?? '',
      appKey: dto.networkDevice.appKey ?? '',
      OTAPin: dto.networkDevice.OTAPin ?? '',
      atPin: dto.networkDevice.atPin ?? '',
      ble: {
        pin: dto.networkDevice?.ble?.pin ?? '',
        appGoogle: dto.networkDevice?.ble?.appGoogle ?? '',
        appIOS: dto.networkDevice?.ble?.appIOS ?? '',
      },
      lastSeenAt: dto.networkDevice.lastSeenAt,
    };

    device.manufacturingDetails = dto.manufacturingDetails;

    if (device.installationDetails) {
      device.installationDetails = {
        installedDate: dto.installationDetails.installedDate,
      };
    }

    return device;
  }

  static toUpdateDeviceV2Entity(dto: UpdateDeviceV2DTO): UpdateDeviceV2Entity {
    const device = new UpdateDeviceV2Entity();

    device.deviceName = dto.deviceName;
    device.description = dto.description;
    device.version = dto.version;
    device.status = dto.status;
    device.skus = dto.skus;
    device.type = dto.type;
    device.status = dto.status;
    device.updatedAt = new Date();
    device.type = dto.type;

    if (dto.installationDetails) {
      device.installationDetails = dto.installationDetails;
    }

    if (dto.manufacturingDetails) {
      device.manufacturingDetails = dto.manufacturingDetails;
    }

    if (dto.location) {
      device.location = dto.location;
    }

    return device;
  }

  static toDeviceV2DeviceDTO(
    entity: DeviceV2Entity,
    sensors?: SensorResponseDto[],
  ): DeviceV2DTO {
    const device = new DeviceV2DTO();

    device.id = entity.id;
    device.deviceName = entity.deviceName;
    device.version = entity.version;
    device.status = entity.status;
    device.description = entity.description;
    device.createdAt = entity.createdAt;
    device.updatedAt = entity.updatedAt;
    device.type = entity.type;
    device.deviceBatteryStatus = entity.deviceBatteryStatus;
    device.skus = entity.skus;
    device.installationDetails = entity.installationDetails;
    device.manufacturingDetails = entity.manufacturingDetails;
    device.networkDevice = entity.networkDevice;
    device.location = entity.location;
    if (sensors) device.sensors = sensors;
    device.networkDevice = entity.networkDevice;
    // device.networkDevice.status = findDeviceStatus(
    //   entity.networkDevice.lastSeenAt,
    // );
    if (device.networkDevice.devEUI) {
      device.networkDevice.status =
        entity.networkDevice.status ||
        findDeviceStatus(entity.networkDevice.lastSeenAt as string);
    } else {
      device.networkDevice.status = NetworkDeviceStatus.ONLINE;
    }

    device.zone = entity.zone;
    if (entity?.specification) device.specification = entity.specification;
    if (entity?.isExternalDosingPresent)
      device.isExternalDosingPresent = entity.isExternalDosingPresent;

    return device;
  }

  static toDeviceDTOs(entities: DeviceV2Entity[]): DeviceV2DTO[] {
    const devices: DeviceV2DTO[] = [];

    for (const device of entities) {
      devices.push(this.toDeviceV2DeviceDTO(device));
    }

    return devices;
  }

  static toGetBundleResponse(
    entity: GetBundleWithDevicesEntity,
  ): GetBundleResponse {
    return {
      id: getMongoID(entity._id),
      deviceIds: getMongoIDs(entity.deviceIds),
      skus: entity.skus,
      customerId: entity.customerId,
      createdAt: getDateFromMongoDate(entity.createdAt),
      updatedAt: getDateFromMongoDate(entity.updatedAt),
      devices: this.aggregateDeviceV2EntityToDTOs(entity.devices),
    };
  }

  static aggregateDeviceV2EntityToDTOs(
    entities: AggregateDeviceV2Entity[],
  ): DeviceV2DTO[] {
    return entities.map((entity) => this.aggregateDeviceV2EntityToDTO(entity));
  }

  static aggregateDeviceV2EntityToDTO(
    entity: AggregateDeviceV2Entity,
  ): DeviceV2DTO {
    const device = new DeviceV2DTO();

    device.id = getMongoID(entity._id);
    device.deviceName = entity.deviceName;
    device.version = entity.version;
    device.status = entity.status;
    device.description = entity.description;
    device.createdAt = new Date(getDateFromMongoDate(entity.createdAt));
    device.updatedAt = new Date(getDateFromMongoDate(entity.updatedAt));
    device.type = entity.type;
    device.deviceBatteryStatus = entity.deviceStatusBattery;
    device.skus = entity.skus;
    device.installationDetails = entity.installationDetails;
    device.manufacturingDetails = entity.manufacturingDetails;
    device.location = entity.location;
    device.networkDevice = entity.networkDevice;

    return device;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const findDeviceStatus = (date: string) => {
  if (!date) return NetworkDeviceStatus.OFFLINE;

  const givenDate = new Date(date);
  const currentDate = new Date();

  const diffInMs = currentDate.getTime() - givenDate.getTime();
  const diffInMinutes = diffInMs / (1000 * 60); // Convert milliseconds to minutes

  return diffInMinutes > 10
    ? NetworkDeviceStatus.OFFLINE
    : NetworkDeviceStatus.ONLINE;
};
