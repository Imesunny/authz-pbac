import api from "@/utilities/api";
import {
  delToModel,
  getToModel,
  patchToModel,
  postToModel,
  putToModel,
} from "@/utilities/effectUtility";
import FarmSelectors from "../farm/farmSelectors";
import ControlModal from "../onboarding/models/controlModel";
import { store } from "../store";
import DeviceConfigModal from "./models/deviceConfig";
import DeviceModel from "./models/deviceModel";
import DeviceWorkflowModel from "./models/deviceWorkflowModel";
import DeviceWorkflowStepsModel from "./models/deviceWorkflowStepsModel";
import RuleModel from "./models/ruleModel";
import { get, post } from "@/utilities/httpClient";
import {
  DefaultDeviceWorkflowPayload,
  DeviceWorkflowRunPayload,
} from "@/pages/devices/deviceWorkflows/type";

export default class DevicesEffects {
  static getDevices() {
    return getToModel(
      DeviceModel,
      api.FARM_DEVICES.replace(
        ":farmId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      )
    );
  }

  static getDeviceConfig(deviceId: string) {
    return getToModel(
      DeviceConfigModal,
      api.DEVICE_CONFIG.replace(":deviceId", deviceId)
    );
  }

  static getDeviceWorkflowsSteps() {
    return getToModel(DeviceWorkflowStepsModel, api.DEVICE_WORKFLOW_STEPS);
  }

  static configureGPIO(payload: object) {
    return postToModel(ControlModal, api.CONTROL, payload);
  }

  static updateDeviceConfig(
    deviceId: string,
    payload: { [k: string]: number | string | boolean | object }
  ) {
    return patchToModel(
      DeviceConfigModal,
      api.DEVICE_CONFIG.replace(":deviceId", deviceId),
      payload
    );
  }

  static getRules() {
    return getToModel(
      RuleModel,
      api.RULE.replace(
        ":farmId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      )
    );
  }

  static addRules(payload: object) {
    return postToModel(
      RuleModel,
      api.RULE.replace(
        ":farmId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      ),
      payload
    );
  }

  static updateRule(ruleId: string, payload: object) {
    return patchToModel(
      RuleModel,
      api.RULE_UPDATE.replace(
        ":farmId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      ).replace(":ruleId", ruleId),
      payload
    );
  }

  static deleteRule(ruleId: string) {
    return delToModel(
      RuleModel,
      api.RULE_UPDATE.replace(
        ":farmId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      ).replace(":ruleId", ruleId)
    );
  }

  static addDeviceWorkflow(payload: DeviceWorkflowModel) {
    return postToModel(
      DeviceWorkflowModel,
      `${api.DEVICE_WORKFLOW.replace(
        ":deviceId",
        payload.deviceId
      )}?farmId=${FarmSelectors.SelectSelectedFarmId(store.getState())}`,
      payload
    );
  }

  static updateDeviceWorkflow(
    payload: DeviceWorkflowModel,
    workflowId: string
  ) {
    return putToModel(
      DeviceWorkflowModel,
      `${api.DEVICE_WORKFLOW_ID.replace(":workflowId", workflowId).replace(
        ":deviceId",
        payload.deviceId
      )}?farmId=${FarmSelectors.SelectSelectedFarmId(store.getState())}`,
      payload
    );
  }

  static getDeviceWorkflows(deviceId: string) {
    return getToModel(
      DeviceWorkflowModel,
      api.DEVICE_WORKFLOW.replace(":deviceId", deviceId)
    );
  }
  static runDeviceWorkflow(payload: DeviceWorkflowRunPayload) {
    return post(
      `${api.DEVICE_WORKFLOW_RUN.replace(
        ":workflowId",
        payload.workflowId
      ).replace(
        ":deviceId",
        payload.deviceId
      )}?farmId=${FarmSelectors.SelectSelectedFarmId(store.getState())}`
    );
  }
  static runDeviceWorkflowReverse(payload: DeviceWorkflowRunPayload) {
    return post(
      `${api.DEVICE_WORKFLOW_RUN_REVERSE.replace(
        ":workflowId",
        payload.workflowId
      ).replace(
        ":deviceId",
        payload.deviceId
      )}?farmId=${FarmSelectors.SelectSelectedFarmId(store.getState())}`
    );
  }
  static runDefaultDeviceWorkflow(payload: DefaultDeviceWorkflowPayload) {
    return post(
      `${api.DEFAULT_DEVICE_WORKFLOW_RUN.replace(
        ":deviceId",
        payload.deviceId
      )}?farmId=${FarmSelectors.SelectSelectedFarmId(store.getState())}`,
      payload
    );
  }
  static requestDeviceWorkflowStatus(deviceId: string) {
    return get(
      `${api.DEVICE_WORKFLOW_STATUS.replace(
        ":deviceId",
        deviceId
      )}?farmId=${FarmSelectors.SelectSelectedFarmId(store.getState())}`
    );
  }
}
