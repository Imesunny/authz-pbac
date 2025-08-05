import { WorkflowStep } from '@workflow/dto/workflow.dto';

export class WorkflowEntity {
  id: string;
  workflowId: string;
  description: string;
  name: string;
  organisationId: string;
  workflowSteps: WorkflowStep[];
  isInbuilt: boolean;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class CreateWorkflowEntity {
  workflowId: string;
  name: string;
  description: string;
  organisationId: string;
  workflowSteps: WorkflowStep[];
  isInbuilt: boolean;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class UpdateWorkflowEntity {
  name: string;
  description: string;
  workflowSteps: WorkflowStep[];
  updatedBy: string;
  updatedDate: Date;
}
