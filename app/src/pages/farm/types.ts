import { Control } from "../polyhouse/types";

export interface Location {
  address: string;
  lat: number;
  long: number;
}

export interface GrowingArea {
  wateringType: string;
  area: number;
  rowCount: number;
  plantCountPerRow: number;
  plantSpacing: number;
  rowSpacing: number;
  nutrientDosing?: string;
}

export interface Zone {
  key?: string | number;
  name: string;
  zoneId?: string;
  systemType: string;
  area: number;
  growingArea: GrowingArea;
  createdBy?: string;
  updatedBy?: string;
  createdDate?: string;
  updatedDate?: string;
  zoneUtilisation?: string;
  activeLifeCycles?: number;
  controls?: Control[];
  color?: string;
}

export interface Nursery {
  key?: string | number;
  nurseryId?: string;
  name: string;
  type: string;
  wateringType: string;
  wateringSchedule: string;
  germinationType: string;
  area: number;
  seedCount: number;
  germinationArea: number;
  createdBy?: string;
  updatedBy?: string;
  createdDate?: string;
  updatedDate?: string;
  activeLifeCycles?: number;
  plantCount?: number;
  controls?: Control[];
}

export interface Polyhouse {
  key?: string | number;
  polyhouseId?: string;
  name: string;
  structureExpectedLife: number;
  plasticExpectedLife: number;
  zones?: Zone[];
  nurseries?: Nursery[];
  createdBy?: string;
  updatedBy?: string;
  createdDate?: string;
  updatedDate?: string;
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
  surveyNumber?: string;
}

export interface Reservoir {
  reservoirId?: string;
  name: string;
  reservoirCapacity: number;
  type?: string;
  createdBy?: string;
  updatedBy?: string;
  createdDate?: string;
  updatedDate?: string;
}

export interface DilutionRatio {
  numerator: number;
  denominator: number;
}

export interface Nutrient {
  type: string;
  dilutionRatio: DilutionRatio;
}

export interface Device {
  deviceId?: string;
  name: string;
  description: string;
  status: string;
  lastPingPacketReceived: string;
  state: string;
}

export interface Farm {
  id?: string;
  farmId: string;
  organisationId?: string;
  name: string;
  area: number;
  cultivableArea: number;
  location?: Location;
  polyhouses?: Polyhouse[];
  reservoirs?: Reservoir[];
  nutrient: Nutrient;
  farmType?: string;
  device?: Device | null;
  state?: string;
  createdBy?: string;
  updatedBy?: string;
  createdDate?: string;
  updatedDate?: string;
  isNDVIEnabled?: boolean;
  polygonId?: string;
  deviceIds?: string[];
}
