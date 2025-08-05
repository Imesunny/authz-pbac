import BaseReducer from "@/utilities/baseReducer";
import WorkflowActions from "./actions";
import { workflowNormalizeSchema } from "./schema";
import OrganizationActions from "../organization/actions";
import { UserDefinedStage } from "@/pages/workflow/addUpdateWorkflow";

export const initialState = {
  workflows: {},
  selectedWorkflow: null,
  userDefinedStages: [], // Add this line
};

export default BaseReducer(initialState, {
  [OrganizationActions.RESET_REDUX_STATE](state) {
    return {
      ...state,
      ...initialState,
    };
  },
  [WorkflowActions.REQUEST_WORKFLOW_FINISHED](state, action) {
    return {
      ...state,
      workflows:
        Array.isArray(action.payload) && action.payload.length > 0
          ? workflowNormalizeSchema(action.payload)
          : {},
    };
  },

  [WorkflowActions.SELECTED_WORKFLOW](state, action) {
    return { ...state, selectedWorkflow: action.payload };
  },
  [WorkflowActions.UPDATE_WORKFLOW_LOCALLY](state, action) {
    return { ...state, workflows: action.payload };
  },
  [WorkflowActions.REQUEST_USER_DEFINED_STAGES_FINISHED](state, action) {
    return {
      ...state,
      userDefinedStages: action.payload || [],
    };
  },
  [WorkflowActions.ADD_USER_DEFINED_STAGE_FINISHED](state, action) {
    return {
      ...state,
      userDefinedStages:
        state.userDefinedStages.length > 0
          ? [...state.userDefinedStages, action.payload]
          : [action.payload],
    };
  },

  [WorkflowActions.UPDATE_USER_DEFINED_STAGE_FINISHED](state, action) {
    return {
      ...state,
      userDefinedStages: state.userDefinedStages.map(
        (stage: UserDefinedStage) =>
          stage.id === action.payload.id ? action.payload : stage
      ),
    };
  },

  [WorkflowActions.UPDATE_USER_DEFINED_STAGE_LOCALLY](state, action) {
    return {
      ...state,
      userDefinedStages: action?.payload?.stepId
        ? state.userDefinedStages.filter(
            (stage: UserDefinedStage) => stage.id !== action.payload.stepId
          )
        : state.userDefinedStages,
    };
  },
});
