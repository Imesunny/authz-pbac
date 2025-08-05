import {
  NutrientDto,
  LocationDto,
  ZoneDto,
  NurseryDto,
  GrowingAreaDto,
  PolyhouseLocationDto,
  PropertiesDto,
} from '@farm/dto/farm.dto';
import { DeviceV2Entity } from './device.v2.entity';
import { Control } from './controls.entity';
import { ControlDTO } from '@farm/dto/control.dto';

export class DeviceEntity {
  deviceId: string;

  name: string;

  description: string;

  status?: string;

  lastPingPacketReceived?: Date;
}

export class CreateDeviceEntity {
  deviceId: string;

  name: string;

  description: string;
}

export class UpdateDeviceEntity {
  name?: string;

  description?: string;
}

export class FarmEntity {
  id: string;
  farmId: string;
  polygonId: string;
  isNDVIEnabled: boolean;
  //customerId: string;
  organisationId: string;
  name: string;
  area: number;
  cultivableArea: number;
  location: LocationDto;
  polyhouses: PolyhouseEntity[];
  reservoirs: ReservoirEntity[];
  nutrient: NutrientDto;
  device: DeviceEntity;
  devices: DeviceV2Entity[];
  deviceIds: string[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
  farmType?: string;
  properties?: PropertiesDto;
}

export class CreateFarmEntity {
  farmId: string;
  //customerId: string;
  organisationId: string;
  name: string;
  area: number;
  cultivableArea: number;
  location: LocationDto;
  nutrient: NutrientDto;
  reservoirs?: ReservoirEntity[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class UpdateFarmEntity {
  name: string;
  area: number;
  cultivableArea: number;
  location: LocationDto;
  nutrient: NutrientDto;
  reservoirs?: ReservoirEntity[];
  updatedBy: string;
  updatedDate: Date;
}

export class PolyhouseEntity {
  name: string;
  polyhouseId: string;
  structureExpectedLife: number;
  plasticExpectedLife: number;
  zones: ZoneDto[];
  nurseries: NurseryDto[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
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
  controls?: ControlDTO[];
  surveyNumber?: string;
  location?: PolyhouseLocationDto;
  properties?: PropertiesDto;
}

export class UpdatePolyhouseEntity {
  name?: string;
  structureExpectedLife?: number;
  plasticExpectedLife?: number;
  zones?: ZoneDto[];
  nurseries?: NurseryDto[];
  updatedBy: string;
  updatedDate: Date;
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
  plantCapacity?: number;
  polyhouseUtilisation?: string;
}

export class ZoneEntity {
  name: string;
  zoneId: string;
  systemType: string;
  area: number;
  growingArea: GrowingAreaDto;
  zoneUtilisation?: string;
  activeLifeCycles?: number;
  createdBy?: string;
  updatedBy?: string;
  createdDate?: Date;
  updatedDate?: Date;
  controls?: Control[];
}

export class UpdateZoneEntity {
  name: string;

  systemType: string;

  area: number;

  growingArea: GrowingAreaDto;

  zoneUtilisation?: string;

  activeLifeCycles?: number;

  updatedBy: string;

  updatedDate: Date;
}

export class NurseryEntity {
  nurseryId: string;
  name: string;
  type: string;
  wateringType: string;
  germinationType: string;
  area: number;
  activeLifeCycles?: number;
  germinationArea?: number;
  plantCount?: number;
  createdBy?: string;
  updatedBy?: string;
  createdDate?: Date;
  updatedDate?: Date;
  controls?: Control[];
}

export class UpdateNurseryEntity {
  type?: string;

  name?: string;

  wateringType?: string;

  germinationType?: string;

  germinationArea?: number;

  plantCount?: number;

  area?: number;

  seedCount?: number;

  activeLifeCycles?: number;

  updatedBy: string;

  updatedDate: Date;
}

export class ReservoirEntity {
  reservoirId: string;

  name: string;

  reservoirCapacity: number;

  type?: string;

  createdBy: string;

  updatedBy: string;

  createdDate: Date;

  updatedDate: Date;
}

export class UpdateReservoirEntity {
  name?: string;

  reservoirCapacity?: number;

  type?: string;

  updatedBy: string;

  updatedDate: Date;
}
