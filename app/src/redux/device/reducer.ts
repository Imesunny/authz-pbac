import {
  DeviceWorkflowStatus,
  RunningDeviceWorkflowPayload,
  StepType,
} from "@/pages/devices/deviceWorkflows/type";
import { Device, Rule } from "@/pages/devices/types";
import BaseReducer from "@/utilities/baseReducer";
import OnboardingActions from "../onboarding/action";
import OrganizationActions from "../organization/actions";
import DeviceActions from "./action";
import { deviceWorkflowNormalizeSchema } from "./Schema";
import { successToast } from "@/utilities/toast";

const initialState = {
  devices: null,
  selectedDevice: null,
  deviceConfig: null,

  rules: null,
  selectedRule: null,
  activeTab: null,

  queueItems: null,

  revisedState: null,

  workflowSteps: [],
  workflows: [],
  runningDeviceWorkflow: {},
};

export default BaseReducer(initialState, {
  [OrganizationActions.RESET_REDUX_STATE](state) {
    return {
      ...state,
      ...initialState,
    };
  },

  [DeviceActions.UPDATE_QUEUE_ITEMS](state, action) {
    const updatedQueueItems =
      state?.queueItems && Array.isArray(state?.queueItems)
        ? [action.payload, ...state.queueItems]
        : [action.payload];
    return {
      ...state,
      queueItems: updatedQueueItems,
    };
  },

  [DeviceActions.UPDATE_QUEUE_BY_SSE](state, action) {
    const updatedQueueItems =
      state?.queueItems && Array.isArray(state?.queueItems)
        ? state.queueItems.filter(
            (queueItem: any) => queueItem._id !== action.payload
          )
        : state.queueItems;
    return {
      ...state,
      queueItems: updatedQueueItems,
    };
  },

  [DeviceActions.REQUEST_DEVICES_FINISHED](state, action) {
    return {
      ...state,
      devices:
        Array.isArray(action.payload) && action.payload.length > 0
          ? action.payload
          : null,
    };
  },

  [DeviceActions.SET_ACTIVE_DEVICE_TAB](state, action) {
    return {
      ...state,
      activeTab: action.payload,
    };
  },

  [DeviceActions.SET_SELECTED_DEVICE](state, action) {
    return {
      ...state,
      selectedDevice: action.payload,
    };
  },

  [DeviceActions.REQUEST_DEVICE_CONFIG_FINISHED](state, action) {
    return {
      ...state,
      deviceConfig: action.payload,
    };
  },

  [DeviceActions.UPDATE_CONFIG_BY_SSE](state, action) {
    const updatedDevice =
      state.devices && Array.isArray(state.devices)
        ? state.devices.map((device: Device) => {
            if (action.payload.deviceId === device.id)
              return {
                ...device,
                settings: action.payload.config,
              };
            return device;
          })
        : null;

    const updatedDeviceConfig =
      state.selectedDevice &&
      action.payload.deviceId === state?.selectedDevice?.id
        ? action.payload.config
        : state.deviceConfig;
    return {
      ...state,
      devices: updatedDevice,
      deviceConfig: updatedDeviceConfig,
    };
  },

  [DeviceActions.UPDATE_DEVICE_BY_SSE](state, action) {
    const updatedDevice =
      state.devices && Array.isArray(state.devices)
        ? state.devices.map((device: Device) => {
            if (action.payload.deviceId === device.id)
              return {
                ...device,
                ...action.payload.device,
              };
            return device;
          })
        : null;

    const updatedSelectedDevice =
      state.selectedDevice &&
      state.selectedDevice.id === action.payload.deviceId
        ? action.payload.device
        : state.selectedDevice;

    return {
      ...state,
      devices: updatedDevice,
      selectedDevice: updatedSelectedDevice,
    };
  },

  [DeviceActions.CONFIGURE_GPIO_PIN_FINISHED](state, action) {
    return {
      ...state,
      deviceConfig: {
        ...state.deviceConfig,
        gpios: {
          ...state.deviceConfig.gpios,
          [action.payload.gpio]: {
            control: {
              ...action.payload,
            },
          },
        },
      },
    };
  },
  [OnboardingActions.UPDATE_GPIO_FINISHED](state, action) {
    let updatedConfig = state.deviceConfig;
    if (action?.payload?.control) {
      updatedConfig = {
        ...state.deviceConfig,
        gpios: {
          ...state.deviceConfig.gpios,
          [action.payload.control.gpio]: {
            control: {
              ...action.payload.control,
            },
          },
        },
      };
    }

    return {
      ...state,
      deviceConfig: updatedConfig,
    };
  },

  [DeviceActions.REQUEST_RULES_FINISHED](state, action) {
    return {
      ...state,
      rules:
        Array.isArray(action.payload) && action.payload.length > 0
          ? action.payload
          : null,
    };
  },

  [DeviceActions.ADD_RULES_FINISHED](state, action) {
    const updatedRules = state.rules
      ? JSON.parse(JSON.stringify(state.rules))
      : [];

    updatedRules.push(action.payload);

    return {
      ...state,
      rules: updatedRules,
    };
  },

  [DeviceActions.DELETE_RULE_LOCALLY](state, action) {
    return {
      ...state,
      rules:
        Array.isArray(state.rules) && state.rules.length > 0
          ? state.rules.filter(
              (rule: { ruleId: string }) => rule.ruleId !== action.payload
            )
          : null,
      selectedRule: null,
    };
  },

  [DeviceActions.UPDATE_RULES_FINISHED](state, action) {
    const rules = state.rules ? JSON.parse(JSON.stringify(state.rules)) : [];

    const updatedRules: Rule[] = [];
    rules.forEach((rule: Rule) => {
      if (rule.ruleId === action.payload.ruleId) {
        updatedRules.push(action.payload);
      } else updatedRules.push(rule);
    });

    return {
      ...state,
      rules: updatedRules.length === 0 ? null : updatedRules,
    };
  },

  [DeviceActions.SET_SELECTED_RULE](state, action) {
    return {
      ...state,
      selectedRule: action.payload,
    };
  },
  [DeviceActions.REQUEST_DEVICE_WORKFLOW_STEPS_FINISHED](state, action) {
    return {
      ...state,
      workflowSteps: action.payload,
    };
  },
  [DeviceActions.REQUEST_DEVICE_WORKFLOWS_FINISHED](state, action) {
    return {
      ...state,
      workflows:
        Array.isArray(action.payload) && action.payload.length > 0
          ? deviceWorkflowNormalizeSchema(action.payload)
          : {},
    };
  },
  [DeviceActions.RESET_RUNNING_DEVICE_WORKFLOW](state, action) {
    const { workflowId } = action.payload;

    return {
      ...state,
      runningDeviceWorkflow: {
        ...state.runningDeviceWorkflow,
        [workflowId]: {
          RUNNING: {},
          FAILED: {},
          SUCCESS: [],
        },
      },
    };
  },
  [DeviceActions.REQUEST_DEVICE_WORKFLOW_STATUS_FINISHED](state, action) {
    return {
      ...state,
      runningDeviceWorkflow: action.payload.data,
    };
  },
  [DeviceActions.UPDATE_RUNNING_DEVICE_WORKFLOW](state, action) {
    const payload: RunningDeviceWorkflowPayload = action.payload;

    const updatedWorkflow = { ...state.runningDeviceWorkflow };

    const singleWorkflow = updatedWorkflow[payload.workflowId]
      ? updatedWorkflow[payload.workflowId]
      : {
          RUNNING: {},
          FAILED: {},
          SUCCESS: [],
        };

    switch (payload.state) {
      case DeviceWorkflowStatus.EXECUTE:
        singleWorkflow.RUNNING = {
          workflowId: payload.workflowId,
          step: payload.step,
        };

        updatedWorkflow[payload.workflowId] = singleWorkflow;

        break;
      case DeviceWorkflowStatus.FAILED:
        singleWorkflow.FAILED = {
          workflowId: payload.workflowId,
          step: payload.step,
        };
        singleWorkflow.RUNNING = {};

        updatedWorkflow[payload.workflowId] = singleWorkflow;

        break;
      case DeviceWorkflowStatus.SUCCESS:
        if (!payload?.step) {
          singleWorkflow.RUNNING = {};
          singleWorkflow.SUCCESS = [];
          singleWorkflow.FAILED = {};

          successToast(`Workflow execution completed successfully`);
        } else {
          singleWorkflow.RUNNING = {};
          singleWorkflow.SUCCESS = singleWorkflow.SUCCESS || [];

          singleWorkflow.SUCCESS = [
            ...singleWorkflow.SUCCESS,
            {
              workflowId: payload.workflowId,
              step: payload.step,
            },
          ];
        }

        updatedWorkflow[payload.workflowId] = singleWorkflow;

        if (
          state.deviceConfig &&
          state.deviceConfig.gpios &&
          payload?.step?.step?.stepType === StepType.CONTROL_EXECUTION
        ) {
          const updatedDeviceConfig = JSON.parse(
            JSON.stringify(state.deviceConfig)
          );

          for (const gpioKey in updatedDeviceConfig.gpios) {
            const gpio = updatedDeviceConfig.gpios[gpioKey];
            if (
              gpio.control &&
              gpio.control.controlId === payload?.step?.metadata?.controlId
            ) {
              gpio.control.active = payload?.step?.metadata?.state === "ON";
              break;
            }
          }

          return {
            ...state,
            deviceConfig: updatedDeviceConfig,
            runningDeviceWorkflow: updatedWorkflow,
          };
        }
    }

    return {
      ...state,
      runningDeviceWorkflow: updatedWorkflow,
    };
  },
});
