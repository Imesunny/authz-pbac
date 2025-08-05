import api from "@/utilities/api";
import {
  getToModel,
  postToModel,
  putToModel,
  delToModel,
} from "@/utilities/effectUtility";
import WorkflowModel from "./models/workflowModel";
import WorkflowStageModel from "./models/workflowStageModel";
import FarmSelectors from "../farm/farmSelectors";
import { store } from "../store";

export default class WorkflowEffects {
  static requestWorkflow() {
    return getToModel(WorkflowModel, api.WORKFLOW);
  }
  static createWorkflow(payload: WorkflowModel) {
    return postToModel(WorkflowModel, api.WORKFLOW, payload);
  }
  static updateWorkflow(payload: WorkflowModel, workflowId: string) {
    return putToModel(
      WorkflowModel,
      api.UPDATE_WORKFLOW.replace(":workflowId", workflowId),
      payload
    );
  }
  static requestUserDefinedStages() {
    return getToModel(WorkflowStageModel, api.DEFAULT_WORKFLOW_STEPS);
  }
  static addUserDefinedStage(payload: Partial<WorkflowStageModel>) {
    return postToModel(WorkflowStageModel, api.WORKFLOW_STAGES, {
      ...payload,
      farmId: FarmSelectors.SelectSelectedFarmId(store.getState()),
    });
  }
  static updateUserDefinedStage(payload: Partial<WorkflowStageModel>) {
    const { id, ...updateData } = payload;
    return putToModel(WorkflowStageModel, `${api.WORKFLOW_STAGES}/${id}`, {
      ...updateData,
      farmId: FarmSelectors.SelectSelectedFarmId(store.getState()),
    });
  }
  static deleteUserDefinedStage(payload: { id: string }) {
    return delToModel(
      WorkflowStageModel,
      `${api.WORKFLOW_STAGES}/${payload.id}`
    );
  }
}
