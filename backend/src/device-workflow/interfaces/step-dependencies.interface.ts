import { DependencyRuleDto } from 'device-workflow/dto/device-workflow.dto';

export interface StepContext {
  stepId: string;
  controlId: string;
  state: string;
  deviceId: string;
  farmId: string;
  workflowId: string;
  userId: string;
  queueItemId: string;
  downlinkId?: string;
  metadata?: Record<string, any>;
  dependencies: DependencyRuleDto[];
  sequence: number;
}

/**
 * Result of step execution
 */
export interface StepResult {
  success: boolean;
  message: string;
  error?: any;
  warnings?: string[];
  dependencyErrors?: Array<{
    dependencyLabel: string;
    type: string;
    message: string;
    error: any;
    required: boolean;
  }>;
  partialErrors?: Array<{
    dependencyLabel: string;
    type: string;
    message: string;
    error: any;
    required: boolean;
  }>;
  queueItemId?: string;
}

/**
 * Base interface for step dependencies
 */
export interface StepDependency {
  name: string;
  order: number;
  execute(context: StepContext): Promise<void | string>;
  validate?(context: StepContext): Promise<boolean>;
}

/**
 * Types of step dependencies
 */
export enum StepDependencyType {
  DEVICE_STATUS = 'DEVICE_STATUS',
  CONTROL_EXECUTION = 'CONTROL_EXECUTION',
  AUDIT = 'AUDIT',
  SSE_NOTIFICATION = 'SSE_NOTIFICATION',
}

/**
 * Configuration for step dependency
 */
export interface StepDependencyConfig {
  type: StepDependencyType;
  enabled: boolean;
  order: number;
  options?: Record<string, any>;
}
