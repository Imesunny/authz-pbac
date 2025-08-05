import routePaths from "@/config/routePaths";
import ErrorModel from "@/models/error/errorModel";
import { router } from "@/routes";
import { SagaAction } from "@/types/redux";
import { createAction, runEffect } from "@/utilities/actionUtility";
import { resultHasError } from "@/utilities/onError";
import { successToast } from "@/utilities/toast";
import { all, call, cancel, put, select, takeEvery } from "redux-saga/effects";
import WorkflowActions from "./actions";
import WorkflowEffects from "./effects";
import { getTranslation } from "@/translation/i18n";
import WorkflowSelectors from "./selectors";
import BreadcrumbActions from "../breadcrumb/action";

function* REQUEST_WORKFLOW(action: SagaAction): Generator {
  yield call(runEffect, action, WorkflowEffects.requestWorkflow);
}

function* CREATE_WORKFLOW(action: SagaAction): Generator {
  const { payload } = action.payload;
  const result = yield call(
    runEffect,
    action,
    WorkflowEffects.createWorkflow,
    payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  successToast(getTranslation("template.createdSuccessfully"));
  yield put(WorkflowActions.requestWorkflow());
  router.navigate(routePaths.template);
}

function* UPDATE_WORKFLOW(action: SagaAction): Generator {
  const { payload, workflowId, isRedirect } = action.payload;
  const response = yield call(
    runEffect,
    action,
    WorkflowEffects.updateWorkflow,
    payload,
    workflowId
  );

  if (resultHasError(response as ErrorModel)) yield cancel();

  const workflowNormalizeData: any = yield select(
    WorkflowSelectors.SelectWorkflowList
  );

  const updatedWorkflow = {
    result: workflowNormalizeData.result,
    entities: {
      workflows: {
        ...workflowNormalizeData.entities.workflows,
        [workflowId]: response,
      },
    },
  };

  yield put(WorkflowActions.updateWorkflowLocally(updatedWorkflow));

  if (isRedirect) {
    successToast(getTranslation("template.updatedSuccessfully"));
    router.navigate(routePaths.template);
  }

  const mappedIds = yield select((state) => state.breadcrumb.mappedIds || {});
  if ("name" in response && "workflowId" in response) {
    yield put(
      BreadcrumbActions.setMappedIds({
        ...mappedIds,
        [String(response.workflowId)]: response.name,
      })
    );

    yield put(BreadcrumbActions.requestBreadcrumbUrl(window.location.pathname));
  }
}

function* REQUEST_USER_DEFINED_STAGES(action: SagaAction): Generator {
  yield call(runEffect, action, WorkflowEffects.requestUserDefinedStages);
}

function* ADD_USER_DEFINED_STAGE(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    WorkflowEffects.addUserDefinedStage,
    action.payload.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  if (action.payload?.callAfterRequestSuccess)
    action.payload.callAfterRequestSuccess();

  // successToast(getTranslation("workflow.stageCreatedSuccessfully"));
  yield put(WorkflowActions.requestUserDefinedStages());
}

function* UPDATE_USER_DEFINED_STAGE(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    WorkflowEffects.updateUserDefinedStage,
    action.payload.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  if (action.payload.workflowId && action.payload.isUpdateWorkflow) {
    const workflow = yield select((state) =>
      WorkflowSelectors.SelectWorkflowList(state)
    );
    const updatedWorkflow = {
      ...workflow,
      entities: {
        ...workflow.entities,
        workflows: {
          ...workflow.entities.workflows,
          [action.payload.workflowId]: {
            ...workflow.entities.workflows[action.payload.workflowId],
            workflowSteps: workflow.entities.workflows[
              action.payload.workflowId
            ].workflowSteps.map((step: any) => {
              if (step.stepId === result.id) {
                return {
                  ...step,
                  ...result,
                };
              }
              return step;
            }),
          },
        },
      },
    };
    yield put(WorkflowActions.updateWorkflowLocally(updatedWorkflow));
  }

  if (action.payload?.callAfterRequestSuccess)
    action.payload.callAfterRequestSuccess(result);

  // successToast(getTranslation("workflow.stageUpdatedSuccessfully"));
  yield put(WorkflowActions.requestUserDefinedStages());
}

function* DELETE_USER_DEFINED_STAGE(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    WorkflowEffects.deleteUserDefinedStage,
    action.payload.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  yield put(
    createAction(WorkflowActions.UPDATE_USER_DEFINED_STAGE_LOCALLY, {
      stepId: action.payload.payload.id,
    })
  );
  if (action.payload?.callAfterRequestSuccess)
    action.payload.callAfterRequestSuccess();

  // successToast(getTranslation("workflow.stageDeletedSuccessfully"));
  yield put(WorkflowActions.requestUserDefinedStages());
}

export default function* rootSaga(): Generator {
  yield all([
    takeEvery(WorkflowActions.REQUEST_WORKFLOW, REQUEST_WORKFLOW),
    takeEvery(WorkflowActions.CREATE_WORKFLOW, CREATE_WORKFLOW),
    takeEvery(WorkflowActions.UPDATE_WORKFLOW, UPDATE_WORKFLOW),
    takeEvery(
      WorkflowActions.REQUEST_USER_DEFINED_STAGES,
      REQUEST_USER_DEFINED_STAGES
    ),
    takeEvery(WorkflowActions.ADD_USER_DEFINED_STAGE, ADD_USER_DEFINED_STAGE),
    takeEvery(
      WorkflowActions.UPDATE_USER_DEFINED_STAGE,
      UPDATE_USER_DEFINED_STAGE
    ),
    takeEvery(
      WorkflowActions.DELETE_USER_DEFINED_STAGE,
      DELETE_USER_DEFINED_STAGE
    ),
  ]);
}
