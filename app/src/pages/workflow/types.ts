export type workflowStageZones = {
  zoneId: string;
  qty: number | null;
  name: string;
};

export type workflowStageNurseries = {
  nurseryId: string;
  qty: number | null;
  name: string;
};

export type workflowStage = {
  id?: number | string;
  name?: string;
  sequence: number;
  stepId?: string;
  description?: string;
  parentId?: string | null;
  duration?: number;
  zoneId?: string[];
  nurseryId?: string[];
  nurseries?: workflowStageNurseries[];
  zones?: workflowStageZones[];
  type?: string;
  isDefault?: boolean;
};

export type workflowPayload = {
  name?: string;
  description?: string;
  workflowSteps: workflowStage[];
};

export type workflow = {
  id: string;
  workflowId: string;
  description: string;
  partnerId: string;
  name: string;
  organisationId: string;
  isInbuilt: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdDate: string;
  updatedDate: string;
  workflowSteps: [workflowStage];
};
