import {
  DeviceType,
  DeviceV2Status,
  NetworkDeviceStatus,
} from '@farm/dto/device.v2.dto';
import { mongoDateType, mongoIDType } from '@shared/database/mng-utils';

export class CreateDeviceV2Entity {
  deviceName: string;
  description: string;
  devEUI: string;
  version: string;
  skus: string[];
  status: DeviceV2Status;
  type: DeviceType;
  location: DeviceLocationEntity;
  networkDevice: NetworkDeviceEntity;
  manufacturingDetails: ManufacturingDetailsEntity;
  installationDetails: InstallationDetailsEntity;
  organisationId: string;
  specification?: { [k: string]: string };
  isExternalDosingPresent?: boolean;
}

export class DeviceV2Entity {
  _id?: any;
  id: string;
  deviceName: string;
  description: string;
  version: string;
  skus: string[];
  status: DeviceV2Status;
  type: DeviceType;
  location: DeviceLocationEntity;
  networkDevice: NetworkDeviceEntity;
  manufacturingDetails: ManufacturingDetailsEntity;
  installationDetails: InstallationDetailsEntity;
  organisationId: string;
  createdAt: Date;
  updatedAt: Date;
  deviceBatteryStatus: number;
  zone?: {
    zoneId?: string;
    name?: string;
    type?: string;
    polyhouseId?: string;
  };
  specification?: { [k: string]: string };
  isExternalDosingPresent?: boolean;
}

export class UpdateDeviceV2Entity {
  id?: string;
  deviceName?: string;
  description?: string;
  version?: string;
  skus?: string[];
  status?: DeviceV2Status;
  type?: DeviceType;
  location?: DeviceLocationEntity;
  networkDevice?: NetworkDeviceEntity;
  manufacturingDetails?: ManufacturingDetailsEntity;
  installationDetails?: InstallationDetailsEntity;
  updatedAt?: Date;
  specification?: { [k: string]: string };
  isExternalDosingPresent?: boolean;
}

export class ManufacturingDetailsEntity {
  manufacturer: string;
  manufacturedDate: number;
  serialNumber: string;
}

export class InstallationDetailsEntity {
  installedDate: number;
}

export class DeviceLocationEntity {
  lat: number;
  long: number;
  farmId: string;
  zoneId: string;
}

export class NetworkDeviceEntity {
  devEUI?: string;
  version?: string;
  firmwareVersion?: string;
  hardwareVersion?: string;
  lastSeenAt?: string;
  status?: NetworkDeviceStatus;
  joinEUI?: string;
  appKey?: string;
  OTAPin?: string;
  atPin?: string;
  ble?: {
    pin?: string;
    appGoogle?: string;
    appIOS?: string;
  };
}

export class CreateDevicesBundle {
  deviceIds: string[];
  customerId: string;
  skus: string[];
}

export class DevicesBundle {
  id: string;
  customerId: string;
  deviceIds: string[];
  skus: string[];
  createdDate: Date;
  updatedDate: Date;
}

export class AggregateDeviceV2Entity {
  _id: mongoIDType;
  deviceName: string;
  description: string;
  version: string;
  skus: string[];
  status: DeviceV2Status;
  type: DeviceType;
  location: DeviceLocationEntity;
  networkDevice: NetworkDeviceEntity;
  manufacturingDetails: ManufacturingDetailsEntity;
  installationDetails: InstallationDetailsEntity;
  createdAt: mongoDateType;
  updatedAt: mongoDateType;
  deviceStatusBattery: number;
  deviceBatteryStatus: number;
}

export class GetBundleWithDevicesEntity {
  _id: mongoIDType;
  deviceIds: mongoIDType[];
  skus: string[];
  customerId: string;
  createdAt: mongoDateType;
  updatedAt: mongoDateType;
  devices: AggregateDeviceV2Entity[];
}
