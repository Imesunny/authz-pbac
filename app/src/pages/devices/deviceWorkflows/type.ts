export enum StepType {
  CONTROL_EXECUTION = "CONTROL_EXECUTION",
  DELAY = "DELAY",
}

export enum StepState {
  ON = "ON",
  OFF = "OFF",
  DELAY = "DELAY",
}

export enum EntityType {
  CONTROLLER = "CONTROLLER",
}

export type DeviceWorkflowStep = {
  createdAt: number;
  id: string;
  isActive: boolean;
  label: string;
  metadata?: Record<string, any>;
  stepType: StepType;
  updatedAt: number;
};

export type DeviceWorkflowPayload = {
  name: string;
  entityId: string;
  deviceId: string;
  entityType: EntityType;
  retryCount: number;
  steps: {
    stepId: string;
    label: string;
    sequence: number;
    metadata: Record<string, any>;
  }[];
};

export type DeviceWorkflowRunPayload = {
  workflowId: string;
  deviceId: string;
};

// Main Control Details Interface
interface MainControlDetails {
  _id: string;
  label: string;
  areaType: string;
  areaId: string;
  areaName: string;
  polyhouseId: string;
  gpio: string;
  componentId: number;
  deviceId: string;
  resetTime: string;
  setTime: string;
  active: boolean;
  farmId: string;
  description: string;
}

// Step Details Interface
interface StepDetails {
  id: string;
  label: string;
  supportedStates: string[];
  delay: number;
  controlComponentId: number;
  createdAt: number;
  updatedAt: number;
  isActive: boolean;
  isDefault: boolean;
  delayMinutes: number;
  stepType: StepType;
}

type StepDefinition = {
  id: string;
  label: string;
  createdAt: number;
  updatedAt: number;
  isActive: boolean;
  stepType: string;
  metadata: Record<string, any>;
};

// Workflow Step Interface
interface WorkflowStep {
  stepId: string;
  label: string;
  sequence: number;
  metadata: Record<string, any>;
  step: StepDefinition;
}

// Main Workflow Interface
interface DeviceWorkflow {
  id: string;
  name: string;
  entityId: string;
  entityType: EntityType;
  farmId: string;
  orgId: string;
  retryCount: number;
  steps: WorkflowStep[];
  createdAt: number;
  updatedAt: number;
}

export type { MainControlDetails, StepDetails, WorkflowStep, DeviceWorkflow };

export enum DeviceWorkflowStatus {
  EXECUTE = "EXECUTE",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
}

export type RunningDeviceWorkflowPayload = {
  workflowId: string;
  step: WorkflowStep;
  state: DeviceWorkflowStatus;
};

export type DefaultDeviceWorkflowPayload = {
  stepType: StepType;
  metadata: Record<string, any>;
  deviceId: string;
};

export type RunningDeviceWorkflow = {
  RUNNING: RunningDeviceWorkflowPayload;
  FAILED: RunningDeviceWorkflowPayload;
  SUCCESS: RunningDeviceWorkflowPayload[];
};

export const stepTypeOptions = [
  { label: "Control Execution", value: StepType.CONTROL_EXECUTION },
  { label: "Delay", value: StepType.DELAY },
];

export const dyanmicWorkflowName = {
  [StepType.CONTROL_EXECUTION]: `${StepType.CONTROL_EXECUTION}-dynamic-workflow`,
};
