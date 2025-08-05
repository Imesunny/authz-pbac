import {
  IsString,
  IsNumber,
  IsNotEmpty,
  IsObject,
  IsNotEmptyObject,
  IsOptional,
  ValidateNested,
  IsArray,
  ArrayNotEmpty,
  IsLatitude,
  IsLongitude,
  Length,
  Matches,
  Min,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  IsLessThanProperty,
  IsNotBlank,
} from '@shared/utils/custom.validation.decorator';
import { DeviceEntity } from '@farm/entity/farm.entity';
import { DeviceV2DTO } from './device.v2.dto';
import { NameRegex } from './const';

export class DeviceDto {
  deviceId: string;

  name: string;

  description: string;

  status?: string;

  lastPingPacketReceived?: Date;
}

export class CreateDeviceDto {
  @IsOptional()
  deviceId: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  name: string;

  @IsString()
  //@IsNotBlank()
  @Length(0, 500)
  description: string;
}

export class UpdateDeviceDto {
  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  name: string;

  @IsOptional()
  @IsString()
  //@IsNotBlank()
  @Length(0, 500)
  description: string;
}

export class PropertiesDto {
  soilDensity?: string;
  cropCoefficient?: number;
}

export class GrowingAreaDto {
  // growingAreaId: string;
  //type: string;
  wateringType: string;
  area: number;
  rowCount: number;
  plantCountPerRow: number;
  plantSpacing: number;
  rowSpacing: number;
  nutrientDosing?: string;
}

export class CreateGrowingAreaDto {
  // @IsString()
  // @IsNotBlank()
  // type: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  wateringType: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  nutrientDosing?: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  area: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  rowCount: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  plantCountPerRow: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  plantSpacing: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  rowSpacing: number;
}

export class UpdateGrowingAreaDto {
  // @IsOptional()
  // @IsString()
  // @IsNotBlank()
  // type: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  nutrientDosing?: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  area: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  rowCount: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  plantCountPerRow: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  plantSpacing: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  rowSpacing: number;
}

export class ZoneDto {
  name: string;
  zoneId: string;
  systemType: string;
  area: number;
  growingArea: GrowingAreaDto;
  zoneUtilisation?: string;
  activeLifeCycles?: number;
  color?: string;
  properties?: PropertiesDto;
}

export class CreateZoneDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  name: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  systemType: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  area: number;

  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => CreateGrowingAreaDto)
  growingArea: CreateGrowingAreaDto;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  zoneUtilisation?: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  activeLifeCycles?: number;
  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PropertiesDto)
  properties?: PropertiesDto;
}

export class UpdateZoneDto {
  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  name: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  systemType: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  area: number;

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => CreateGrowingAreaDto)
  growingArea: CreateGrowingAreaDto;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  zoneUtilisation?: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  activeLifeCycles?: number;
  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PropertiesDto)
  properties?: PropertiesDto;
}

export class GerminationDto {
  // type: string;
  wateringType: string;
  area: number;
  activeLifeCycles?: number;
}

export class CreateGerminationDto {
  // @IsString()
  // @IsNotBlank()
  // type: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  wateringType: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  area: number;

  // @IsNumber()
  // @IsNotEmpty()
  // @Min(1)
  // seedCount: number;

  @IsOptional()
  @IsNumber()
  @IsNotBlank()
  activeLifeCycles?: number;
}

export class UpdateGerminationDto {
  // @IsOptional()
  // @IsString()
  // @IsNotBlank()
  // germinationId: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  type: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  wateringType: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  area: number;

  // @IsOptional()
  // @IsNumber()
  // @IsNotEmpty()
  // @Min(1)
  // seedCount: number;

  @IsOptional()
  @IsNumber()
  @IsNotBlank()
  activeLifeCycles?: number;
}

export class NurseryDto {
  nurseryId: string;
  name: string;
  type: string;
  wateringType: string;
  germinationType: string;
  area: number;
  activeLifeCycles?: number;
  germinationArea?: number;
  plantCount?: number;
  properties?: PropertiesDto;
}

export class CreateNurseryDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  type: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  name: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  wateringType: string;

  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  germinationType: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  germinationArea?: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  area: number;

  // @IsNumber()
  // @IsNotEmpty()
  // @Min(1)
  // seedCount: number;

  @IsOptional()
  @IsNumber()
  @IsNotBlank()
  activeLifeCycles?: number;
  @IsOptional()
  @IsNumber()
  @IsNotBlank()
  plantCount?: number;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PropertiesDto)
  properties?: PropertiesDto;
}

export class UpdateNurseryDto {
  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  type: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  name: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  wateringType: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  germinationType: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  germinationArea: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  area: number;

  // @IsOptional()
  // @IsNumber()
  // @IsNotEmpty()
  // @Min(1)
  // seedCount: number;
  @IsOptional()
  @IsNumber()
  @IsNotBlank()
  activeLifeCycles?: number;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PropertiesDto)
  properties?: PropertiesDto;
}

export class PolyhouseDto {
  polyhouseId: string;
  name: string;
  structureExpectedLife: number;
  plasticExpectedLife: number;
  zones: ZoneDto[];
  nurseries: NurseryDto[];
  polyhouseType?: string;
  climateContol?: string;
  polyhouseArea?: number;
  gutterHeight?: number;
  topHeight?: number;
  acfNumber?: number;
  dosingUnilateral?: string;
  externalWeatherMonitoringSystem?: boolean;
  sideVentilation?: boolean;
  shadeNet?: boolean;
  shadeNetType?: string;
  activeLifeCycles?: number;
  plantCapacity?: number;
  polyhouseUtilisation?: string;
  properties?: PropertiesDto;
}

export class PolyhouseLocationDto {
  @IsString()
  address?: string;

  @IsNumber()
  @IsLatitude()
  lat?: number;

  @IsNumber()
  @IsLongitude()
  long?: number;
}

export class CreatePolyhouseDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  name: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  structureExpectedLife?: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  plasticExpectedLife?: number;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateZoneDto)
  zones?: CreateZoneDto[];

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateNurseryDto)
  nurseries?: CreateNurseryDto[];

  @IsOptional()
  @IsString()
  @IsNotBlank()
  polyhouseType?: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  climateContol: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  polyhouseArea?: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  gutterHeight?: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  topHeight?: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  acfNumber: number;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  dosingUnilateral: string;

  @IsOptional()
  @IsBoolean()
  externalWeatherMonitoringSystem?: boolean;

  @IsOptional()
  @IsBoolean()
  sideVentilation?: boolean;

  @IsOptional()
  @IsBoolean()
  shadeNet?: boolean;

  @IsOptional()
  @IsString()
  shadeNetType?: string;

  @IsOptional()
  @IsNumber()
  plantCapacity?: number;

  @IsOptional()
  @IsString()
  polyhouseUtilisation?: string;

  @IsOptional()
  @IsString()
  surveyNumber?: string;
  @IsOptional()
  @IsObject()
  location?: PolyhouseLocationDto;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PropertiesDto)
  properties?: PropertiesDto;
}

export class UpdatePolyhouseDto {
  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  polyhouseId: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  name: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  structureExpectedLife: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  plasticExpectedLife: number;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ZoneDto)
  zones: ZoneDto[];

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => NurseryDto)
  nurseries: NurseryDto[];

  @IsOptional()
  @IsString()
  @IsNotBlank()
  polyhouseType: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  climateContol: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  polyhouseArea: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  gutterHeight: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  topHeight: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  acfNumber: number;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  dosingUnilateral: string;

  @IsOptional()
  @IsBoolean()
  externalWeatherMonitoringSystem: boolean;

  @IsOptional()
  @IsBoolean()
  sideVentilation: boolean;

  @IsOptional()
  @IsBoolean()
  shadeNet: boolean;

  @IsOptional()
  @IsString()
  shadeNetType: string;

  @IsOptional()
  @IsNumber()
  plantCapacity?: number;
  @IsOptional()
  @IsString()
  polyhouseUtilisation?: string;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PropertiesDto)
  properties?: PropertiesDto;
}

export class DilutionRatioDto {
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  numerator: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  denominator: number;
}

export class NutrientDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  type: string;

  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => DilutionRatioDto)
  dilutionRatio: DilutionRatioDto;
}

export class ReservoirDto {
  reservoirId: string;

  name: string;

  reservoirCapacity: number;

  type?: string;
}

export class CreateReservoirDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  name: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  reservoirCapacity: number;

  @IsOptional()
  @IsString()
  type?: string;
}

export class UpdateReservoirDto {
  @IsOptional()
  @IsString()
  @IsNotBlank()
  reservoirId: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  name: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  reservoirCapacity: number;

  @IsOptional()
  @IsString()
  type?: string;
}

export class LocationDto {
  @IsString()
  @IsNotBlank()
  address: string;

  @IsNumber()
  @IsNotEmpty()
  @IsLatitude()
  lat: number;

  @IsNumber()
  @IsNotEmpty()
  @IsLongitude()
  long: number;
}

export class CreateFarmDto {
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'String should not contain special characters',
  })
  name: string;

  @IsString()
  @IsNotBlank()
  farmType: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  area: number;

  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  @IsLessThanProperty('area', {
    message: 'Cultivable area must be less than or equal to farm area',
  })
  cultivableArea: number;

  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => LocationDto)
  location: LocationDto;

  //polyhouses: Polyhouse[];

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateReservoirDto)
  reservoirs: ReservoirDto[];

  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => NutrientDto)
  nutrient: NutrientDto;

  //device: Device;
}

export class UpdateFarmDto {
  @IsOptional()
  @IsString()
  @IsNotBlank()
  @Length(1, 50)
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  name: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  area: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  @IsLessThanProperty('area', {
    message: 'Cultivable area must be less than or equal to farm area',
  })
  cultivableArea: number;

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => LocationDto)
  location: LocationDto;

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => NutrientDto)
  nutrient: NutrientDto;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ReservoirDto)
  reservoirs: ReservoirDto[];
}

export class FarmMetricsDto {
  polyhouses: number;
  reservoirs: number;
  nurseries: number;
  zones: number;
  farmUtilization: string;
  availableInventory: string;
  overdueTasks: number;
  alarms: number;
}

export class FarmResponseDto {
  farmId: string;
  //customerId: string;
  organisationId: string;
  name: string;
  area: number;
  cultivableArea: number;
  location: LocationDto;
  polyhouses: PolyhouseDto[];
  reservoirs: ReservoirDto[];
  nutrient: NutrientDto;
  device: DeviceDto;
  devices: DeviceV2DTO[];
  farmType?: string;
  properties?: PropertiesDto;
}

export class SensorQRInfoResponseDTO {
  farmName: string;
  farmId: string;
  deviceId: DeviceEntity;
  area: number;
  createdDate: Date;
  updatedDate: Date;
  location: LocationDto;
}

export class SensorCreateQRResponseDTO {
  base64URL: string;
  deviceId: string;
}
