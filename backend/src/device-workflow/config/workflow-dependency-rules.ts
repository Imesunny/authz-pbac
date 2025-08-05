export enum DependencyLabel {
  DEVICE_STATUS = 'DEVICE_STATUS',
  AUDIT = 'AUDIT',
  SSE_NOTIFICATION = 'SSE_NOTIFICATION',
  DEVICE_ACK = 'DEVICE_ACK',
  AUDIT_RECEIVE = 'AUDIT_RECEIVE',
  SSE_RECEIVE_NOTIFICATION = 'SSE_RECEIVE_NOTIFICATION',
}

export enum DependencyType {
  BEFORE = 'BEFORE',
  AFTER = 'AFTER',
}

export interface DependencyRule {
  label: DependencyLabel;
  type: string;
  required: boolean;
}

export interface WorkflowDependencyConfig {
  condition: (stepIndex: number) => boolean;
  dependencies: DependencyRule[];
}

export const workflowDependencyRules: WorkflowDependencyConfig[] = [
  {
    condition: (stepIndex) => stepIndex === 0,
    dependencies: [
      {
        label: DependencyLabel.DEVICE_STATUS,
        type: DependencyType.BEFORE,
        required: true,
      },
      {
        label: DependencyLabel.AUDIT,
        type: DependencyType.AFTER,
        required: true,
      },
      {
        label: DependencyLabel.SSE_NOTIFICATION,
        type: DependencyType.AFTER,
        required: true,
      },
      {
        label: DependencyLabel.DEVICE_ACK,
        type: DependencyType.AFTER,
        required: true,
      },
      {
        label: DependencyLabel.AUDIT_RECEIVE,
        type: DependencyType.AFTER,
        required: true,
      },
      {
        label: DependencyLabel.SSE_RECEIVE_NOTIFICATION,
        type: DependencyType.AFTER,
        required: true,
      },
    ],
  },
  {
    condition: (stepIndex) => stepIndex > 0,
    dependencies: [
      {
        label: DependencyLabel.AUDIT,
        type: DependencyType.AFTER,
        required: true,
      },
      {
        label: DependencyLabel.SSE_NOTIFICATION,
        type: DependencyType.AFTER,
        required: true,
      },
      {
        label: DependencyLabel.DEVICE_ACK,
        type: DependencyType.AFTER,
        required: true,
      },
      {
        label: DependencyLabel.AUDIT_RECEIVE,
        type: DependencyType.AFTER,
        required: true,
      },
      {
        label: DependencyLabel.SSE_RECEIVE_NOTIFICATION,
        type: DependencyType.AFTER,
        required: true,
      },
    ],
  },
];
