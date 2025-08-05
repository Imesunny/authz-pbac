import {
  DeviceWorkflowStep,
  RunningDeviceWorkflow,
} from "@/pages/devices/deviceWorkflows/type";
import { RootState } from "../store";
import { normalizeData } from "@/types/normalize";
import { deviceWorkflowDenormalizeSchema } from "./Schema";
import { createSelector } from "@reduxjs/toolkit";

export default class DeviceSelectors {
  static SelectDevices = (state: RootState) => state?.device?.devices;

  static SelectSelectedDevice = (state: RootState) =>
    state?.device?.selectedDevice;

  static SelectDeviceConfig = (state: RootState) => state?.device?.deviceConfig;

  static SelectRules = (state: RootState) => state?.device?.rules;

  static SelectSelectRules = (state: RootState) => state?.device?.selectedRule;

  static SelectActiveTab = (state: RootState) => state?.device?.activeTab;

  static SelectQueueItems = (state: RootState) => state?.device?.queueItems;

  static SelectWorkflowSteps = (state: RootState): DeviceWorkflowStep[] =>
    state?.device?.workflowSteps;

  static SelectDeviceWorkflowList = (state: RootState): normalizeData =>
    state?.device?.workflows;

  static SelectDenormalizeDeviceWorkflow = createSelector(
    (state) => state?.device?.workflows,
    (normalizedWorkflows) =>
      deviceWorkflowDenormalizeSchema(normalizedWorkflows) || []
  );

  static SelectDeviceWorkflowById = (state: RootState, id: string) => {
    if (!id) {
      return null;
    }
    if (id.includes("dynamic-workflow")) {
      return {
        id: "dynamic-workflow",
        label: "Dynamic Workflow",
        steps: [],
        status: "default",
      };
    }

    return state.device?.workflows?.entities?.workflows?.[id];
  };

  static SelectRunningDeviceWorkflow = (
    state: RootState,
    workflowId?: string
  ): RunningDeviceWorkflow | Record<string, string> => {
    if (!workflowId) {
      return {};
    }

    return state.device?.runningDeviceWorkflow?.[workflowId] || {};
  };
}
