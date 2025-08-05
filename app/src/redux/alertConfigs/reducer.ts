import BaseReducer from "@/utilities/baseReducer";
import {
  addAlertConfigNormalizedSchema,
  alertConfigNormalizeSchema,
} from "./schema";
import AlertConfigActions from "./action";

const initialState = {
  alertConfigs: null,
  selectedAlertConfig: null,
  alerts: [],
  alertsInNotification: [],
  totalAlerts: 0,
  alertIsActive: false,
  selectedAlerts: null,
};

export default BaseReducer(initialState, {
  [AlertConfigActions.REQUEST_ALERT_CONFIGS_FINISHED]: (state, action) => {
    return {
      ...state,
      alertConfigs:
        Array.isArray(action.payload) && action.payload.length > 0
          ? alertConfigNormalizeSchema(action.payload)
          : null,
    };
  },
  [AlertConfigActions.ADD_ALERT_CONFIG_FINISHED]: (state, action) => {
    return {
      ...state,
      alertConfigs: addAlertConfigNormalizedSchema(
        state?.alertConfigs,
        action.payload
      ),
    };
  },
  [AlertConfigActions.SELECT_ALERT_CONFIG]: (state, action) => {
    return {
      ...state,
      selectedAlertConfig: action.payload,
    };
  },
  [AlertConfigActions.UPDATE_ALERT_CONFIG_FINISHED]: (state, action) => {
    return {
      ...state,
      alertConfigs: {
        entities: {
          alertConfigs: {
            ...state.alertConfigs.entities.alertConfigs,
            [action.payload.alertConfigId]: {
              ...state.alertConfigs.entities.alertConfigs[
                action.payload.alertConfigId
              ],
              ...action.payload,
            },
          },
        },
        result: state.alertConfigs.result,
      },
      selectedAlertConfig: state.selectedAlertConfig ? action.payload : null,
    };
  },
  [AlertConfigActions.DELETE_ALERT_CONFIG_FINISHED]: (state, action) => {
    const alertConfigs = { ...state.alertConfigs.entities.alertConfigs };
    delete alertConfigs[action.payload.alertConfigId];
    return {
      ...state,
      alertConfigs: {
        entities: {
          alertConfigs,
        },
        result: state.alertConfigs.result.filter(
          (id: string) => id !== action.payload.alertConfigId
        ),
      },
    };
  },
  [AlertConfigActions.ADD_ALERT]: (state, action) => {
    const alerts = [...state.alerts];
    const index = alerts.findIndex((alert) => alert.id === action.payload.id);
    if (index !== -1) {
      alerts.splice(index, 1);
    }
    alerts.unshift(action.payload);

    const alertsInNotification = [...state.alertsInNotification];
    const ind = alerts.findIndex((alert) => alert.id === action.payload.id);
    if (ind !== -1) {
      alertsInNotification.splice(index, 1);
    }
    alertsInNotification.unshift(action.payload);
    return {
      ...state,
      alerts: alerts,
      alertsInNotification: alertsInNotification,
    };
  },

  [AlertConfigActions.FETCH_ALERTS_FINISHED]: (state, action) => {
    const alerts = state.alerts ? [...state.alerts] : [];
    const refresh = action.meta?.refresh;
    const alertNotifications = action.meta?.alertNotifications;
    if (alertNotifications) {
      return {
        ...state,
        alertsInNotification: action.payload.alerts,
      };
    }
    return {
      ...state,
      alerts: !refresh
        ? [...alerts, ...action.payload.alerts]
        : action.payload.alerts,
      totalAlerts: action.payload.total,
    };
  },
  [AlertConfigActions.SET_ALERT_IS_ACTIVE]: (state, action) => {
    return {
      ...state,
      alertIsActive: action.payload,
    };
  },
  [AlertConfigActions.SELECT_ALERTS_BY_CONFIG_ID]: (state, action) => {
    const selectedAlerts = state.alerts.filter(
      (alert:any) => alert.alertConfigId === action.payload.alertConfigId
    );

    if(!action.payload.alertConfigId){
      return {
        ...state,
        selectedAlerts: null,
      };
    }
    return {
      ...state,
      selectedAlerts,
    };
  }
});
