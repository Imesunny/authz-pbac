import { UserDefinedStage } from "@/pages/workflow/addUpdateWorkflow";
import { workflow, workflowPayload } from "@/pages/workflow/types";
import { normalizeData } from "@/types/normalize";
import { createAction } from "@/utilities/actionUtility";

const WorkflowActions = {
  REQUEST_WORKFLOW: "workflow/REQUEST_WORKFLOW",
  REQUEST_WORKFLOW_FINISHED: "workflow/REQUEST_WORKFLOW_FINISHED",
  CREATE_WORKFLOW: "workflow/CREATE_WORKFLOW",
  CREATE_WORKFLOW_FINISHED: "workflow/CREATE_WORKFLOW_FINISHED",
  UPDATE_WORKFLOW: "workflow/UPDATE_WORKFLOW",
  UPDATE_WORKFLOW_FINISHED: "workflow/UPDATE_WORKFLOW_FINISHED",
  SELECTED_WORKFLOW: "workflow/SELECTED_WORKFLOW",
  UPDATE_WORKFLOW_LOCALLY: "workflow/UPDATE_WORKFLOW_LOCALLY",
  REQUEST_USER_DEFINED_STAGES: "workflow/REQUEST_USER_DEFINED_STAGES",
  REQUEST_USER_DEFINED_STAGES_FINISHED:
    "workflow/REQUEST_USER_DEFINED_STAGES_FINISHED",
  ADD_USER_DEFINED_STAGE: "workflow/ADD_USER_DEFINED_STAGE",
  ADD_USER_DEFINED_STAGE_FINISHED: "workflow/ADD_USER_DEFINED_STAGE_FINISHED",
  UPDATE_USER_DEFINED_STAGE: "workflow/UPDATE_USER_DEFINED_STAGE",
  UPDATE_USER_DEFINED_STAGE_FINISHED:
    "workflow/UPDATE_USER_DEFINED_STAGE_FINISHED",
  DELETE_USER_DEFINED_STAGE: "workflow/DELETE_USER_DEFINED_STAGE",
  DELETE_USER_DEFINED_STAGE_FINISHED:
    "workflow/DELETE_USER_DEFINED_STAGE_FINISHED",
  UPDATE_USER_DEFINED_STAGE_LOCALLY:
    "workflow/UPDATE_USER_DEFINED_STAGE_LOCALLY",

  requestWorkflow: () => createAction(WorkflowActions.REQUEST_WORKFLOW),
  selectWorkflow: (workflow: workflow | null) =>
    createAction(WorkflowActions.SELECTED_WORKFLOW, workflow),
  createWorkflow: ({ payload }: { payload: workflowPayload }) =>
    createAction(WorkflowActions.CREATE_WORKFLOW, {
      payload,
    }),
  updateWorkflow: ({
    payload,
    workflowId,
    isRedirect,
  }: {
    payload: workflowPayload;
    workflowId: string | undefined;
    isRedirect?: boolean;
  }) =>
    createAction(WorkflowActions.UPDATE_WORKFLOW, {
      payload,
      workflowId,
      isRedirect,
    }),

  updateWorkflowLocally(workflows: normalizeData) {
    return createAction(WorkflowActions.UPDATE_WORKFLOW_LOCALLY, workflows);
  },
  requestUserDefinedStages: () =>
    createAction(WorkflowActions.REQUEST_USER_DEFINED_STAGES),

  addUserDefinedStage: (
    payload: { name: string; description?: string; type: string },
    callAfterRequestSuccess?: () => void
  ) =>
    createAction(WorkflowActions.ADD_USER_DEFINED_STAGE, {
      payload,
      callAfterRequestSuccess,
    }),
  updateUserDefinedStage: (
    payload: { id: string; name: string; description?: string; type: string },
    workflowId: string | null,
    isUpdateWorkflow: boolean = true,
    callAfterRequestSuccess?: (step: UserDefinedStage) => void
  ) =>
    createAction(WorkflowActions.UPDATE_USER_DEFINED_STAGE, {
      payload,
      workflowId,
      isUpdateWorkflow,
      callAfterRequestSuccess,
    }),
  deleteUserDefinedStage: (
    payload: { id: string },
    callAfterRequestSuccess?: () => void
  ) =>
    createAction(WorkflowActions.DELETE_USER_DEFINED_STAGE, {
      payload,
      callAfterRequestSuccess,
    }),
};
export default WorkflowActions;
