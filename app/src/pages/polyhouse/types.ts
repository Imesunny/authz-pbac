import { ZoneType } from "../devices/types";
import { Nursery, Zone } from "../farm/types";
import {
  workflowStage,
  workflowStageNurseries,
  workflowStageZones,
} from "../workflow/types";

type WorkflowInstanceStepZone = {
  qty: number;
  zoneId: string;
  name: string;
};

type WorkflowInstanceStepNursery = {
  qty: number;
  nurseryId: string;
  name: string;
};

export type Control = {
  controlId: string;
  deviceId: string;
  areaType: ZoneType;
  areaId: string;
  farmId: string;
  polyhouseId: string;
  gpio: string;
  componentId: number;
  active: boolean;
  areaName: string;
  startTime: string;
  endTime: string;
};

export interface Polyhouse {
  polyhouseId: string;
  name: string;
  structureExpectedLife: number;
  plasticExpectedLife: number;
  zones: Zone[];
  nurseries: Nursery[];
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
  controls: Control[] | null;
}

export interface Schedule {
  id: number;
  stopTime: number;
  startTime: number;
  duration?: string;
}

export interface Parameter {
  parameterId: string;
  uiLabel: string;
  visiblity: string;
  description: string;
  defaultValue: string;
  minValue: number | null;
  maxValue: number | null;
  currentValue: string;
  setting: any | null;
  isWriteable: boolean;
  isSchedule: boolean;
  scheduleCount: number;
  maxSchedule: number;
  schedule: Schedule[] | null;
  isGraph: boolean;
  unit: string | null;
  readDataType: string;
  writeDataType: string;
  sensorId?: string;
}

export interface Sensor {
  id: string;
  sensorId: string;
  deviceId: string;
  sensorComponent: string;
  version: string;
  iotDeviceVersion: string;
  provider: string;
  category: string;
  zoneId: string;
  createdBy: string;
  updatedBy: string;
  createdDate: string;
  updatedDate: string;
  parameters: Parameter[];
  count?: number;
  isManual?: boolean;
  area?: string;
}

export interface Graph {
  uiLabel: string;
  unit: string | null;
  parameterId: string;
  sensorId: string;
  labels: string[];
  values: number[];
}

export interface WorkflowInstanceStepLog {
  qty: number;
  movement: number;
  date: string;
  stageMoveType: string;
}

export interface WorkflowInstanceStep {
  name: string;
  stepId: string;
  parentId: string | null;
  description: string | null;
  sequence: number;
  duration: number;
  startDate: string;
  actualStartDate: string;
  endDate: string;
  actualEndDate: string | null;
  inboundQty: number;
  outboundQty: number;
  qty: number;
  mortalityQty: number;
  status: string | null;
  zoneId: string | null;
  nurseryId: string | null;
  nurseries: WorkflowInstanceStepNursery[];
  zones: WorkflowInstanceStepZone[];
  workflowInstanceStepLogs: WorkflowInstanceStepLog[];
  plantPhysiology?: PlantPhysiology[];
}

export interface InventoryProduct {
  id: string;
  subCategoryId: string;
  name: string;
  unit: string;
  properties: any | null;
  isAdminApproved: boolean;
  createdBy: string;
  updatedBy: string;
  createdDate: string;
  updatedDate: string;
}

export interface Inventory {
  id: string;
  productId: string;
  farmId: string;
  description: string;
  provider: string;
  quantity: number;
  used: number;
  wastage: number;
  createdBy: string;
  updatedBy: string;
  createdDate: string;
  updatedDate: string;
  product: InventoryProduct;
}

export interface Lifecycle {
  id: string;
  name: string;
  description: string;
  workflowInstanceId: string;
  inventoryId: string;
  organisationId: string;
  farmId: string;
  polyhouseId: string;
  batchPrefix: string;
  completedBy: string;
  startedBy: string;
  createdBy: string;
  updatedBy: string;
  qty: number;
  startedOn: string;
  createdDate: string;
  updatedDate: string | Date;
  recentMovedStage: string;
  completedOn: string | null;
  workflowInstanceSteps: WorkflowInstanceStep[];
  status: string;
  isCompleted: boolean;
  unit: string;
  batches: any[];
  inventory: Inventory;
  expectedInventory: number;
  expectedInventoryPrice: number;
  unUsedInventory: number;
  unUsedInventoryPrice: number;
  usedInventory: number;
  usedInventoryPrice: number;
}

export interface AddSensorData {
  polyhouse: {
    id?: string;
    zoneId?: string;
    nurseryId?: string;
  };
  parameters: ParameterType[];
}

export interface ParameterType {
  parameterId: string;
  value: string;
  time: number;
}
export type SaveLifeCyclePayload = {
  name: string;
  description?: string;
  farmId: string;
  polyhouseId: string;
  workflowInstanceSteps: workflowStage[];
};

export type StartLifeCyclePayload = {
  batchPrefix: string;
  inventoryId: string;
  qty: number;
  price?: number;
  unit: string;
  startDate: string;
  nurseryId?: string;
  zoneId?: string;
  type?: string;
  zones?: workflowStageZones[];
  nurseries?: workflowStageNurseries[];
  usedInventory?: {
    qty: number;
    price: number;
  };
};

export type MoveCropsInLifeCyclePayload = {
  mortalityQty: number;
  outboundQty: number;
  moveDate: string;
  id?: string;
  nurserId?: string;
  zoneId?: string;
  sourceId?: string;
  destinationId?: string;
  sourceNurseryId?: string;
  sourceZoneId?: string;
  destinationZoneId?: string;
  destinationNurseryId?: string;
  stageMoveType?: string;
};

export type HarvestCropsInLifeCyclePayload = {
  mortalityQty: number;
  outboundQty: number;
  qty: number;
  pricePerUnit: number;
  harvestDate: string;
  nurseryId?: string;
  zoneId?: string;
  type?: string;
};

export enum InstanceStageMoveType {
  FORWARD = "FORWARD",
  BACKWARD = "BACKWARD",
}

export type componentUpdatePayload = {
  sensorId: string;
  parameterId: string;
  payload: {
    currentValue: string;
    writeDataType: "string";
  };
};

export type GrowthParameters = {
  rootBiomass?: number;
  rootBiomassUnit?: string;
  shootBiomass?: number;
  shootBiomassUnit?: string;
  leafArea?: number;
  leafAreaUnit?: string;
  plantHeight?: number;
  plantHeightUnit?: string;
  leafCount?: number;
  nodeCount?: number;
  flowerCount?: number;
  fruitCount?: number;
  shootCount?: number;
  headDiameter?: number;
  headDiameterUnit?: string;
  stemDiameter?: number;
  stemDiameterUnit?: string;
  plantWeight?: number;
  plantWeightUnit?: string;
};

export type VisualParameters = {
  leafColor?: string;
  wiltingSymptoms?: string;
};

export type FunctionalParameters = {
  spadValue?: number;
  spadUnit?: string;
};

export type PlantPhysiology = {
  id?: string;
  plantNumber?: string;
  growthParameters?: GrowthParameters;
  visualParameters?: VisualParameters;
  functionalParameters?: FunctionalParameters;
};
