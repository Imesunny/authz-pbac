import BaseReducer from "@/utilities/baseReducer";
import PolyhouseActions from "./action";
import {
  filterDosingSensor,
  groupByTypeAndUILabel,
  groupByUILabel,
  polyhouseNormalizeSchema,
} from "./Schema";
import { Parameter, Sensor } from "@/pages/polyhouse/types";
import OrganizationActions from "../organization/actions";
import { cloneDeep } from "lodash";
import { hasIotDeviceVersion2 } from "@/pages/polyhouse/utills";

const initialState = {
  polyhouses: null,
  selectedPolyhouse: null,
  sensorData: null,
  sensors: null,
  components: null,
  batchCount: null,
  selectedSensorName: null,
  graph: null,
  componentData: null,
  selectedNursery: null,
  nurserySensorData: null,
  nurseryComponentData: null,
  selectedZone: null,
  zoneSensorData: null,
  zoneComponentData: null,
  lifeCycles: null,
  farmLifeCycles: [],
  allSensorTypes: null,
  dosingSensors: null,

  isManualSensorPresent: false,
  isLifecycleRefresh: true,
  currentWorkflowInstanceId: null,
};

export default BaseReducer(initialState, {
  [OrganizationActions.RESET_REDUX_STATE](state) {
    return {
      ...state,
      ...initialState,
    };
  },
  [PolyhouseActions.REQUEST_POLYHOUSES_FINISHED](state, action) {
    return {
      ...state,
      polyhouses: Array.isArray(action.payload)
        ? polyhouseNormalizeSchema(action.payload)
        : null,
    };
  },

  [PolyhouseActions.SET_SELECTED_POLYHOUSE](state, action) {
    return {
      ...state,
      selectedPolyhouse: action.payload,
    };
  },

  [PolyhouseActions.SET_SELECTED_NURSERY](state, action) {
    return {
      ...state,
      selectedNursery: action.payload,
    };
  },

  [PolyhouseActions.SET_SELECTED_ZONE](state, action) {
    return {
      ...state,
      selectedZone: action.payload,
    };
  },

  [PolyhouseActions.REQUEST_SENSOR_DATA_FOR_POLYHOUSE_FINISHED](state, action) {
    const { sensorWithoutDosing, dosingSensors, isManualSensorPresent } =
      filterDosingSensor(action.payload);

    return {
      ...state,
      isManualSensorPresent: isManualSensorPresent,
      sensorData: Array.isArray(action.payload)
        ? groupByUILabel(action.payload)
        : null,
      sensors:
        Array.isArray(action.payload) && sensorWithoutDosing.length > 0
          ? sensorWithoutDosing
          : null,
      allSensorTypes:
        Array.isArray(action.payload) &&
        hasIotDeviceVersion2(action.payload) &&
        sensorWithoutDosing.length > 0
          ? groupByTypeAndUILabel(sensorWithoutDosing)
          : null,
      dosingSensors:
        Array.isArray(action.payload) &&
        hasIotDeviceVersion2(action.payload) &&
        dosingSensors.length > 0
          ? dosingSensors
          : null,
      // ? groupByTypeAndUILabel(dosingSensors)
      // : null,
    };
  },
  [PolyhouseActions.UPDATE_SENSOR_LOCALLY](state, action) {
    return {
      ...state,
      sensorData: action.payload,
    };
  },
  [PolyhouseActions.UPDATE_ZONE_SENSOR_LOCALLY](state, action) {
    return {
      ...state,
      zoneSensorData: action.payload,
    };
  },
  [PolyhouseActions.UPDATE_NURSERY_SENSOR_LOCALLY](state, action) {
    return {
      ...state,
      nurserySensorData: action.payload,
    };
  },
  [PolyhouseActions.SET_SENSORS](state, action) {
    return {
      ...state,
      sensors: action.payload,
    };
  },
  [PolyhouseActions.SET_COMPONENTS](state, action) {
    return {
      ...state,
      components: action.payload,
    };
  },
  [PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_POLYHOUSE_FINISHED](
    state,
    action
  ) {
    return {
      ...state,
      componentData: Array.isArray(action.payload)
        ? groupByUILabel(action.payload)
        : null,
      components: Array.isArray(action.payload) ? action.payload : [],
    };
  },

  [PolyhouseActions.REQUEST_SENSOR_DATA_FOR_NURSERY_FINISHED](state, action) {
    const { sensorWithoutDosing, dosingSensors, isManualSensorPresent } =
      filterDosingSensor(action.payload);
    return {
      ...state,
      isManualSensorPresent: isManualSensorPresent,
      nurserySensorData:
        Array.isArray(action.payload) && sensorWithoutDosing.length > 0
          ? groupByUILabel(sensorWithoutDosing)
          : null,
      sensors:
        Array.isArray(action.payload) && sensorWithoutDosing.length > 0
          ? sensorWithoutDosing
          : null,
      allSensorTypes:
        Array.isArray(action.payload) &&
        hasIotDeviceVersion2(action.payload) &&
        sensorWithoutDosing.length > 0
          ? groupByTypeAndUILabel(sensorWithoutDosing)
          : null,
      dosingSensors:
        Array.isArray(action.payload) &&
        hasIotDeviceVersion2(action.payload) &&
        dosingSensors.length > 0
          ? dosingSensors
          : null,
      // ? groupByTypeAndUILabel(dosingSensors)
      // : null,
    };
  },

  [PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_NURSERY_FINISHED](
    state,
    action
  ) {
    return {
      ...state,
      nurseryComponentData: Array.isArray(action.payload)
        ? groupByUILabel(action.payload)
        : null,
      components: Array.isArray(action.payload) ? action.payload : [],
    };
  },

  [PolyhouseActions.REQUEST_SENSOR_DATA_FOR_ZONE_FINISHED](state, action) {
    const { sensorWithoutDosing, dosingSensors, isManualSensorPresent } =
      filterDosingSensor(action.payload);

    return {
      ...state,
      isManualSensorPresent: isManualSensorPresent,
      zoneSensorData:
        Array.isArray(action.payload) && sensorWithoutDosing.length > 0
          ? groupByUILabel(sensorWithoutDosing)
          : null,
      sensors: Array.isArray(action.payload) ? sensorWithoutDosing : null,
      allSensorTypes:
        Array.isArray(action.payload) &&
        hasIotDeviceVersion2(action.payload) &&
        sensorWithoutDosing.length > 0
          ? groupByTypeAndUILabel(sensorWithoutDosing)
          : null,
      dosingSensors:
        Array.isArray(action.payload) &&
        hasIotDeviceVersion2(action.payload) &&
        dosingSensors.length > 0
          ? dosingSensors
          : null,
      // ? groupByTypeAndUILabel(dosingSensors)
      // : null,
    };
  },

  [PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_ZONE_FINISHED](state, action) {
    return {
      ...state,
      zoneComponentData: Array.isArray(action.payload)
        ? groupByUILabel(action.payload)
        : null,
      components: Array.isArray(action.payload) ? action.payload : [],
    };
  },

  [PolyhouseActions.REQUEST_BATCH_COUNT_FINISHED](state, action) {
    return {
      ...state,
      batchCount: action.payload?.batchCount,
    };
  },

  [PolyhouseActions.SET_SELECTED_SENSOR](state, action) {
    return {
      ...state,
      selectedSensorName: action.payload,
    };
  },

  [PolyhouseActions.SET_GRAPH_DATA_LOCALLY](state, action) {
    const graphData = { [action.payload.sensorId]: { ...action.payload } };
    return {
      ...state,
      graph: !state.graph ? { ...graphData } : { ...state.graph, ...graphData },
    };
  },

  [PolyhouseActions.REQUEST_LIFE_CYCLE_FOR_POLYHOUSE_FINISHED](state, action) {
    return {
      ...state,
      lifeCycles: Array.isArray(action.payload) ? action.payload : null,
    };
  },

  [PolyhouseActions.UPDATE_NURSERY_FINISHED](state, action) {
    return {
      ...state,
      selectedNursery: action.payload,
    };
  },

  [PolyhouseActions.UPDATE_ZONE_FINISHED](state, action) {
    return {
      ...state,
      selectedZone: action.payload,
    };
  },

  [PolyhouseActions.UPDATE_POLYHOUSE_LOCALLY](state, action) {
    return {
      ...state,
      selectedPolyhouse: action.payload.polyhouse,
      polyhouses: action.payload.polyhouses,
    };
  },

  [PolyhouseActions.REQUEST_POLYHOUSE_FINISHED](state, action) {
    return {
      ...state,
      selectedPolyhouse: action.payload,
    };
  },

  [PolyhouseActions.REQUEST_ZONE_FINISHED](state, action) {
    return {
      ...state,
      selectedZone: action.payload,
    };
  },

  [PolyhouseActions.REQUEST_NURSERY_FINISHED](state, action) {
    return {
      ...state,
      selectedNursery: action.payload,
    };
  },

  [PolyhouseActions.UPDATE_SCHEDULE_LOCALLY](state, action) {
    const { key, sensor, uiLabel } = action.payload;
    const updatedSensor = state[key]?.[uiLabel].map((sen: Sensor) => {
      if (sen.sensorId !== sensor.sensorId) return sen;
      return sensor;
    });
    return {
      ...state,
      [key]: { ...state[key], [uiLabel]: updatedSensor },
    };
  },
  [PolyhouseActions.REQUEST_FARM_LIFECYCLE_FINISHED](state, action) {
    return {
      ...state,
      farmLifeCycles: Array.isArray(action.payload) ? action.payload : [],
    };
  },
  [PolyhouseActions.REQUEST_UPDATE_COMPONENT_VALUE_FINISHED](state, action) {
    const updatedData = cloneDeep(state.componentData);

    updatedData[action.payload.uiLabel]?.forEach((component: Sensor) => {
      if (component.parameters) {
        component.parameters = component.parameters.map(
          (parameter: Parameter) => {
            if (parameter.parameterId === action.payload.parameterId) {
              parameter = {
                ...parameter,
                currentValue: action.payload.currentValue,
              };
            }
            return parameter;
          }
        );
      }
    });

    return {
      ...state,
      componentData: updatedData,
      sensorData: updatedData,
    };
  },
  [PolyhouseActions.ADD_PLANT_PHYSIOLOGY_FINISHED](state, action) {
    const updatedLifeCycles = state.lifeCycles?.map((cycle: any) => {
      if (cycle.workflowInstanceId === action.payload.workflowInstanceId) {
        return { ...action.payload };
      }
      return cycle;
    });

    return {
      ...state,
      lifeCycles: updatedLifeCycles,
      isLifecycleRefresh: false,
    };
  },
  [PolyhouseActions.UPDATE_PLANT_PHYSIOLOGY_FINISHED](state, action) {
    const updatedLifeCycles = state.lifeCycles?.map((cycle: any) => {
      if (cycle.workflowInstanceId === action.payload.workflowInstanceId) {
        return { ...action.payload };
      }
      return cycle;
    });

    return {
      ...state,
      lifeCycles: updatedLifeCycles,
      isLifecycleRefresh: false,
    };
  },
  [PolyhouseActions.UPDATE_PLANT_PHYSIOLOGY_LOCALLY]: (state, action) => {
    if (
      action.payload?.workflowId &&
      action.payload?.workflowStepId &&
      action.payload?.plantId
    ) {
      const { workflowId, workflowStepId, plantId } = action.payload;
      const updatedLifeCycles = state.lifeCycles?.map((cycle: any) => {
        if (cycle.workflowInstanceId === workflowId) {
          const updatedSteps = cycle.workflowInstanceSteps.map((step: any) => {
            if (step.stepId === workflowStepId) {
              return {
                ...step,
                plantPhysiology: step.plantPhysiology.filter(
                  (plant: any) => plant.id !== plantId
                ),
              };
            }
            return step;
          });
          return { ...cycle, workflowInstanceSteps: updatedSteps };
        }
        return cycle;
      });

      return {
        ...state,
        lifeCycles: updatedLifeCycles,
        isLifecycleRefresh: false,
      };
    }
  },

  [PolyhouseActions.REQUEST_LIFECYCLE_REFRESH](state) {
    return {
      ...state,
      isLifecycleRefresh: true,
      currentWorkflowInstanceId: null,
    };
  },

  [PolyhouseActions.SET_WORKFLOW_INSTANCE_ID](state, action) {
    return {
      ...state,
      currentWorkflowInstanceId: action.payload,
    };
  },
});
