import { SensorResponseDto } from '@sensor/dto/sensor.dto';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsLatitude,
  IsLongitude,
  IsMongoId,
  IsNotEmpty,
  IsNotEmptyObject,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Length,
  ValidateNested,
} from 'class-validator';
import { DeviceConfigurationV2DTO } from './device.config.dto.v2';

export enum DeviceV2Status {
  ED = 'SHIPPED',
  INSTORE = 'INSTORE',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export enum NetworkDeviceStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
}

export enum DeviceType {
  CLIMATE_SOIL_NODE = 'CLIMATE_SOIL_NODE',
  CONTROLLER_DOSING_UNIT = 'CONTROLLER_DOSING_UNIT',
  ROUTER = 'ROUTER',
  WEATHER_STATION = 'WEATHER_STATION',
  WATER_PRESSURE_SENSOR = 'WATER_PRESSURE_SENSOR',
  WATER_FLOW_METER = 'WATER_FLOW_METER',
}

export class ManufacturingDetailsDTO {
  @IsString()
  @IsNotEmpty()
  manufacturer: string;

  @IsNumber()
  @IsNotEmpty()
  manufacturedDate: number;

  @IsOptional()
  @IsString()
  serialNumber: string;
}

export class InstallationDetailsDTO {
  @IsNumber()
  @IsNotEmpty()
  installedDate: number;
}

export class NetworkDeviceDTO {
  @IsString()
  @IsNotEmpty()
  devEUI?: string;

  @IsString()
  @IsNotEmpty()
  version?: string;

  @IsString()
  @IsNotEmpty()
  firmwareVersion?: string;

  @IsString()
  @IsNotEmpty()
  hardwareVersion?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  lastSeenAt?: string;

  @IsEnum(NetworkDeviceStatus)
  @IsOptional()
  status?: NetworkDeviceStatus;

  joinEUI?: string;
  appKey?: string;
  OTAPin?: string;
  atPin?: string;
  @IsObject()
  @IsOptional()
  @IsNotEmptyObject()
  ble?: {
    pin?: string;
    appGoogle?: string;
    appIOS?: string;
  };
}

export class DeviceLocationDTO {
  @IsNumber()
  @IsNotEmpty()
  @IsLatitude()
  @IsOptional()
  lat: number;

  @IsNumber()
  @IsNotEmpty()
  @IsLongitude()
  @IsOptional()
  long: number;

  @IsString()
  @IsOptional()
  farmId: string;

  @IsString()
  @IsOptional()
  zoneId: string;
}

export class CreateDeviceV2DTO {
  activationKey: string;
  @IsString()
  @IsOptional()
  @Length(2, 100)
  deviceName: string;

  @IsString()
  @IsOptional()
  description: string;

  @IsString()
  @IsNotEmpty()
  version: string;

  @IsNumber()
  @IsOptional()
  installedDate: number;

  @IsEnum(DeviceType)
  @IsNotEmpty()
  type: DeviceType;

  @IsEnum(DeviceV2Status)
  status: DeviceV2Status;

  @ArrayMinSize(1, { message: 'minimum one sku should be there' })
  @IsNotEmpty()
  skus: string[];

  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => NetworkDeviceDTO)
  networkDevice: NetworkDeviceDTO;

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => DeviceLocationDTO)
  location: DeviceLocationDTO;

  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => ManufacturingDetailsDTO)
  manufacturingDetails: ManufacturingDetailsDTO;

  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => InstallationDetailsDTO)
  installationDetails: InstallationDetailsDTO;

  @IsString()
  organisationId: string;
}

export class UpdateDeviceV2DTO {
  @IsString()
  @IsOptional()
  @Length(2, 100)
  deviceName: string;

  @IsString()
  @IsOptional()
  description: string;

  @IsString()
  @IsOptional()
  version: string;

  @IsNumber()
  @IsOptional()
  installedDate: number;

  @IsOptional()
  @IsEnum(DeviceType)
  type: DeviceType;

  @IsOptional()
  @IsEnum(DeviceV2Status)
  status: DeviceV2Status;

  @IsOptional()
  @ArrayMinSize(1, { message: 'minimum one sku should be there' })
  skus: string[];

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => NetworkDeviceDTO)
  networkDevice: NetworkDeviceDTO;

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => DeviceLocationDTO)
  location: DeviceLocationDTO;

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => ManufacturingDetailsDTO)
  manufacturingDetails: ManufacturingDetailsDTO;

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => InstallationDetailsDTO)
  installationDetails: InstallationDetailsDTO;
}

export class DeviceV2DTO {
  id: string;
  deviceName: string;
  location: DeviceLocationDTO;
  networkDevice: NetworkDeviceDTO;
  manufacturingDetails: ManufacturingDetailsDTO;
  installationDetails: InstallationDetailsDTO;
  description: string;
  version: string;
  skus: string[];
  status: DeviceV2Status;
  type: DeviceType;
  organisationId: string;
  createdAt: Date;
  updatedAt: Date;
  deviceBatteryStatus: number;
  zone?: {
    zoneId?: string;
    name?: string;
  };
  settings?: DeviceConfigurationV2DTO;
  sensors?: SensorResponseDto[];
  specification?: { [k: string]: string };
  isExternalDosingPresent?: boolean;
}

export class AssignFarmToDeviceDTO {
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  @IsOptional()
  deviceName: string;

  @IsString()
  @IsOptional()
  description: string;

  @IsString()
  @IsNotEmpty()
  farmId: string;

  @IsString()
  @IsOptional()
  polyhouseId: string;

  @IsString()
  @IsOptional()
  zoneId: string;
}

export class AssignSensorToDeviceDTO {
  @IsString()
  @IsNotEmpty()
  polyhouseId: string;

  @IsString()
  @IsOptional()
  zoneId: string;

  @IsString()
  @IsNotEmpty()
  farmId: string;
}

export class CreateDevicesBundleDTO {
  @IsArray()
  @ArrayMinSize(1, { message: 'minimum one device should be shipped' })
  @IsMongoId({ each: true, message: 'each device should have valid id' })
  deviceIds: string[];

  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsNotEmpty()
  @IsOptional()
  skus: string[];
}

export class GetBundleResponse {
  id: string;
  deviceIds: string[];
  skus: string[];
  customerId: string;
  createdAt: string;
  updatedAt: string;
  devices: any[];
}
