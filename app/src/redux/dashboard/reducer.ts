import BaseReducer from "@/utilities/baseReducer";
import DashboardActions from "./action";
import OrganizationActions from "../organization/actions";
import dayjs from "dayjs";
import { dateWithTimeFormat } from "@/pages/polyhouse/utills";

const initialState = {
  harvestedBreakup: null,
  batchHarvest: null,
  farmUtilizationBasedOnCrops: null,
  farmUtilizationBasedOnStages: null,
  mortalityRate: null,
  dashboardTasks: null,
  farmMetrics: null,
  polyhouseSensors: null,
  farmCost: null,

  polygon: null,
  ndviHistory: null,
  ndviMap: null,
  weatherStation: [],
  weatherStationGraph: null,
  layer: null,
};

export default BaseReducer(initialState, {
  [OrganizationActions.RESET_REDUX_STATE](state) {
    return {
      ...state,
      ...initialState,
    };
  },
  [DashboardActions.REQUEST_WEATHER_STATION_DATA_FINISHED](state, action) {
    return {
      ...state,
      weatherStation: action.payload,
    };
  },
  [DashboardActions.UPDATE_WEATHER_DATA_LOCALLY](state, action) {
    return {
      ...state,
      weatherStation: action.payload,
    };
  },
  [DashboardActions.REQUEST_POLYGON_FINISHED](state, action) {
    return {
      ...state,
      polygon: action.payload,
    };
  },
  [DashboardActions.REQUEST_LAYER_MAPPING_FINISHED](state, action) {
    return {
      ...state,
      layer: action.payload,
    };
  },
  [DashboardActions.REQUEST_NDVI_HISTORICAL_DATA_FINISHED](state, action) {
    return {
      ...state,
      ndviHistory: Array.isArray(action.payload)
        ? action.payload.reverse()
        : null,
    };
  },
  [DashboardActions.REQUEST_NDVI_IMAGES_FINISHED](state, action) {
    const { ndviMap } = state;
    let newNdviMap = null;
    if (!ndviMap && Array.isArray(action.payload)) {
      newNdviMap = action.payload.reverse();
    } else if (Array.isArray(action.payload)) {
      newNdviMap = [...ndviMap, ...action.payload.reverse()];
    }
    return {
      ...state,
      ndviMap: newNdviMap || ndviMap,
    };
  },
  [DashboardActions.REQUEST_HARVESTED_BREAKUP_FINISHED](state, action) {
    return {
      ...state,
      harvestedBreakup: action.payload,
    };
  },

  [DashboardActions.REQUEST_POLYHOUSE_SENSORS_FINISHED](state, action) {
    return {
      ...state,
      polyhouseSensors: action.payload.polyhouseSensors,
    };
  },
  [DashboardActions.REQUEST_FARM_METRICS_FINISHED](state, action) {
    return {
      ...state,
      farmMetrics: action.payload,
    };
  },

  [DashboardActions.REQUEST_BATCH_HARVEST_FINISHED](state, action) {
    return {
      ...state,
      batchHarvest: action.payload,
    };
  },

  [DashboardActions.REQUEST_FARM_UTILIZATION_ON_CROPS_FINISHED](state, action) {
    return {
      ...state,
      farmUtilizationBasedOnCrops: action.payload,
    };
  },

  [DashboardActions.REQUEST_FARM_UTILIZATION_ON_STAGES_FINISHED](
    state,
    action
  ) {
    return {
      ...state,
      farmUtilizationBasedOnStages: action.payload,
    };
  },

  [DashboardActions.REQUEST_MORTALITY_RATE_FINISHED](state, action) {
    return {
      ...state,
      mortalityRate: action.payload,
    };
  },

  [DashboardActions.REQUEST_DASHBOARD_TASKS_FINISHED](state, action) {
    return {
      ...state,
      dashboardTasks: action.payload,
    };
  },
  [DashboardActions.REQUEST_FARM_COST_FINISHED](state, action) {
    return {
      ...state,
      farmCost: action.payload,
    };
  },
  [DashboardActions.REQUEST_WEATHER_STATION_GRAPH_DATA_FINISHED](
    state,
    action
  ) {
    return {
      ...state,
      weatherStationGraph: {
        ...action.payload,
        labels: Array.isArray(action.payload?.labels)
          ? action.payload.labels.map((label: string) =>
              dayjs(label).format(dateWithTimeFormat)
            )
          : action.payload.labels,
      },
    };
  },
});
