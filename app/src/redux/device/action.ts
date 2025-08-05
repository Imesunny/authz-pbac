import {
  DefaultDeviceWorkflowPayload,
  DeviceWorkflowPayload,
  DeviceWorkflowRunPayload,
  RunningDeviceWorkflowPayload,
} from "@/pages/devices/deviceWorkflows/type";
import { Device, Rule } from "@/pages/devices/types";
import { createAction } from "@/utilities/actionUtility";

const DeviceActions = {
  REQUEST_DEVICES: "devices/REQUEST_DEVICES",
  REQUEST_DEVICES_FINISHED: "devices/REQUEST_DEVICES_FINISHED",
  SET_SELECTED_DEVICE: "devices/SET_SELECTED_DEVICE",
  UPDATE_DEVICE_CONFIG: "devices/UPDATE_DEVICE_CONFIG",
  UPDATE_DEVICE_CONFIG_FINISHED: "devices/UPDATE_DEVICE_CONFIG_FINISHED",
  REQUEST_DEVICE_CONFIG: "devices/REQUEST_DEVICE_CONFIG",
  REQUEST_DEVICE_CONFIG_FINISHED: "devices/REQUEST_DEVICE_CONFIG_FINISHED",
  UPDATE_CONFIG_BY_SSE: "devices/UPDATE_CONFIG_BY_SSE",
  UPDATE_DEVICE_BY_SSE: "devices/UPDATE_DEVICE_BY_SSE",
  CONFIGURE_GPIO_PIN: "devices/CONFIGURE_GPIO_PIN",
  CONFIGURE_GPIO_PIN_FINISHED: "devices/CONFIGURE_GPIO_PIN_FINISHED",

  REQUEST_RULES: "devices/REQUEST_RULES",
  REQUEST_RULES_FINISHED: "devices/REQUEST_RULES_FINISHED",
  UPDATE_RULES: "devices/UPDATE_RULES",
  UPDATE_RULES_FINISHED: "devices/UPDATE_RULES_FINISHED",
  ADD_RULES: "devices/ADD_RULES",
  ADD_RULES_FINISHED: "devices/ADD_RULES_FINISHED",
  DELETE_RULES: "devices/DELETE_RULES",
  DELETE_RULES_FINISHED: "devices/DELETE_RULES_FINISHED",
  SET_SELECTED_RULE: "devices/SET_SELECTED_RULE",
  DELETE_RULE_LOCALLY: "devices/DELETE_RULE_LOCALLY",

  SET_ACTIVE_DEVICE_TAB: "devices/SET_ACTIVE_DEVICE_TAB",
  UPDATE_QUEUE_ITEMS: "devices/UPDATE_QUEUE_ITEMS",
  UPDATE_QUEUE_BY_SSE: "devices/UPDATE_QUEUE_BY_SSE",

  REQUEST_DEVICE_WORKFLOW_STEPS: "devices/REQUEST_DEVICE_WORKFLOW_STEPS",
  REQUEST_DEVICE_WORKFLOW_STEPS_FINISHED:
    "devices/REQUEST_DEVICE_WORKFLOW_STEPS_FINISHED",

  ADD_DEVICE_WORKFLOW: "devices/ADD_DEVICE_WORKFLOW",
  ADD_DEVICE_WORKFLOW_FINISHED: "devices/ADD_DEVICE_WORKFLOW_FINISHED",
  UPDATE_DEVICE_WORKFLOW: "devices/UPDATE_DEVICE_WORKFLOW",
  UPDATE_DEVICE_WORKFLOW_FINISHED: "devices/UPDATE_DEVICE_WORKFLOW_FINISHED",

  REQUEST_DEVICE_WORKFLOWS: "devices/REQUEST_DEVICE_WORKFLOWS",
  REQUEST_DEVICE_WORKFLOWS_FINISHED:
    "devices/REQUEST_DEVICE_WORKFLOWS_FINISHED",

  RUN_DEVICE_WORKFLOW: "devices/RUN_DEVICE_WORKFLOW",
  RUN_DEVICE_WORKFLOW_FINISHED: "devices/RUN_DEVICE_WORKFLOW_FINISHED",
  RUN_DEVICE_WORKFLOW_REVERSE: "devices/RUN_DEVICE_WORKFLOW_REVERSE",
  RUN_DEVICE_WORKFLOW_REVERSE_FINISHED:
    "devices/RUN_DEVICE_WORKFLOW_REVERSE_FINISHED",
  UPDATE_RUNNING_DEVICE_WORKFLOW: "devices/UPDATE_RUNNING_DEVICE_WORKFLOW",
  RESET_RUNNING_DEVICE_WORKFLOW: "devices/RESET_RUNNING_DEVICE_WORKFLOW",
  RUN_DEFAULT_DEVICE_WORKFLOW: "devices/RUN_DEFAULT_DEVICE_WORKFLOW",
  RUN_DEFAULT_DEVICE_WORKFLOW_FINISHED:
    "devices/RUN_DEFAULT_DEVICE_WORKFLOW_FINISHED",
  REQUEST_DEVICE_WORKFLOW_STATUS: "devices/REQUEST_DEVICE_WORKFLOW_STATUS",
  REQUEST_DEVICE_WORKFLOW_STATUS_FINISHED:
    "devices/REQUEST_DEVICE_WORKFLOW_STATUS_FINISHED",

  updateQueueBySSE(queueId: string) {
    return createAction(this.UPDATE_QUEUE_BY_SSE, queueId);
  },

  updateQueueItems(queue: any) {
    return createAction(this.UPDATE_QUEUE_ITEMS, queue);
  },

  setActiveDeviceTab(tab: string) {
    return createAction(this.SET_ACTIVE_DEVICE_TAB, tab);
  },

  requestRules() {
    return createAction(this.REQUEST_RULES);
  },

  updateRules(
    fieldName: string,
    ruleId: string,
    value: { [k: string]: string | boolean | object },
    callAfterRequestSuccess?: () => void
  ) {
    return createAction(
      this.UPDATE_RULES,
      { value, ruleId, callAfterRequestSuccess },
      false,
      {
        scope: fieldName,
      }
    );
  },

  addRule(
    value: { [k: string]: string | boolean | object },
    callAfterRequestSuccess?: () => void
  ) {
    return createAction(this.ADD_RULES, { value, callAfterRequestSuccess });
  },

  deleteRule(value: string) {
    return createAction(this.DELETE_RULES, value);
  },

  deleteRuleLocally(value: string) {
    return createAction(this.DELETE_RULE_LOCALLY, value);
  },

  setRule(rule: Rule | null) {
    return createAction(this.SET_SELECTED_RULE, rule);
  },

  fetchDevices(isRefresh = false) {
    return createAction(this.REQUEST_DEVICES, isRefresh);
  },

  setDevice(device: Device | null | any) {
    return createAction(this.SET_SELECTED_DEVICE, device);
  },

  updateDeviceConfig(
    deviceId: string,
    value: { [k: string]: number | string | boolean | object },
    callAfterRequestSucess?: () => void
  ) {
    return createAction(this.UPDATE_DEVICE_CONFIG, {
      deviceId,
      value,
      callAfterRequestSucess,
    });
  },

  requestDeviceConfig(deviceId: string) {
    return createAction(this.REQUEST_DEVICE_CONFIG, deviceId);
  },

  updateConfigBySSE(deviceId: string, config: { [k: string]: object }) {
    return createAction(this.UPDATE_CONFIG_BY_SSE, { deviceId, config });
  },

  updateDeviceBySSE(deviceId: string, device: Device) {
    return createAction(this.UPDATE_DEVICE_BY_SSE, { deviceId, device });
  },

  configureGPIO(values: object, callAfterRequestSucess?: (data: any) => void) {
    return createAction(this.CONFIGURE_GPIO_PIN, {
      values,
      callAfterRequestSucess,
    });
  },

  requestDeviceWorkflowSteps() {
    return createAction(this.REQUEST_DEVICE_WORKFLOW_STEPS);
  },
  addDeviceWorkflow(payload: DeviceWorkflowPayload) {
    return createAction(this.ADD_DEVICE_WORKFLOW, payload);
  },
  updateDeviceWorkflow(payload: DeviceWorkflowPayload, workflowId: string) {
    return createAction(this.UPDATE_DEVICE_WORKFLOW, { payload, workflowId });
  },
  requestDeviceWorkflows(deviceId: string) {
    return createAction(this.REQUEST_DEVICE_WORKFLOWS, deviceId);
  },
  runDeviceWorkflow(payload: DeviceWorkflowRunPayload) {
    return createAction(this.RUN_DEVICE_WORKFLOW, payload, false, {
      scope: payload.workflowId,
    });
  },
  runDeviceWorkflowReverse(payload: DeviceWorkflowRunPayload) {
    return createAction(this.RUN_DEVICE_WORKFLOW_REVERSE, payload, false, {
      scope: payload.workflowId,
    });
  },
  updateRunningDeviceWorkflow(payload: RunningDeviceWorkflowPayload) {
    return createAction(this.UPDATE_RUNNING_DEVICE_WORKFLOW, payload);
  },
  resetRunningDeviceWorkflow(workflowId: string) {
    return createAction(this.RESET_RUNNING_DEVICE_WORKFLOW, workflowId);
  },
  runDefaultDeviceWorkflow(payload: DefaultDeviceWorkflowPayload) {
    return createAction(this.RUN_DEFAULT_DEVICE_WORKFLOW, payload, false, {
      scope: payload.metadata.controlId,
    });
  },
  requestDeviceWorkflowStatus(deviceId: string) {
    return createAction(this.REQUEST_DEVICE_WORKFLOW_STATUS, deviceId);
  },
};
export default DeviceActions;
