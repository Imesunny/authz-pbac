import { generateUniqueId } from '@shared/utils/utils';
import {
  CreateWorkflowDto,
  UpdateWorkflowDto,
} from '@workflow/dto/workflow.dto';
import {
  WorkflowEntity,
  CreateWorkflowEntity,
} from '@workflow/entity/workflow.entity';
import { ReqUser } from '@auth/dto/login.auth.dto';

export class WorkflowMapper {
  static toCreateWorkflow(
    workflow: CreateWorkflowDto,
    user: ReqUser,
  ): CreateWorkflowEntity {
    return {
      ...workflow,
      workflowId: generateUniqueId('wf'),
      organisationId: user.organisationId,
      createdBy: user.idUser,
      createdDate: new Date(),
      updatedBy: user.idUser,
      updatedDate: new Date(),
      isInbuilt: true,
    };
  }

  static toWorkflowResponse(workflow: WorkflowEntity) {
    return {
      ...workflow,
    };
  }

  static toUpdateWorkflow(workflow: UpdateWorkflowDto, customerId: string) {
    return {
      ...workflow,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }
}
