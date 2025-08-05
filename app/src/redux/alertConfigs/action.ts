import { createAction } from "@/utilities/actionUtility";

const AlertConfigActions = {
  ADD_ALERT_CONFIG: "alertConfig/CREATE_ALERT_CONFIG",
  ADD_ALERT_CONFIG_FINISHED: "alertConfig/CREATE_ALERT_CONFIG_FINISHED",
  REQUEST_ALERT_CONFIGS: "alertConfig/REQUEST_ALERT_CONFIGS",
  REQUEST_ALERT_CONFIGS_FINISHED: "alertConfig/REQUEST_ALERT_CONFIGS_FINISHED",
  DELETE_ALERT_CONFIG: "alertConfig/DELETE_ALERT_CONFIG",
  DELETE_ALERT_CONFIG_FINISHED: "alertConfig/DELETE_ALERT_CONFIG_FINISHED",
  SELECT_ALERT_CONFIG: "alertConfig/SELECT_ALERT_CONFIG",
  SELECT_ALERT_CONFIG_FINISHED: "alertConfig/SELECT_ALERT_CONFIG_FINISHED",
  UPDATE_ALERT_CONFIG: "alertConfig/UPDATE_ALERT_CONFIG",
  UPDATE_ALERT_CONFIG_FINISHED: "alertConfig/UPDATE_ALERT_CONFIG_FINISHED",
  ADD_ALERT: "alertConfig/ADD_ALERT",
  FETCH_ALERTS: "alertConfig/FETCH_ALERTS",
  FETCH_ALERTS_FINISHED: "alertConfig/FETCH_ALERTS_FINISHED",
  SET_ALERT_IS_ACTIVE: "alertConfig/SET_ALERT_IS_ACTIVE",
  SELECT_ALERTS_BY_CONFIG_ID: "alertConfig/SELECT_ALERTS_BY_CONFIG_ID",


  addAlertConfig(payload: any) {
    return createAction(this.ADD_ALERT_CONFIG, payload);
  },

  requestAlertConfigs() {
    return createAction(this.REQUEST_ALERT_CONFIGS);
  },

  deleteAlertConfig(id: string) {
    return createAction(this.DELETE_ALERT_CONFIG, id);
  },

  selectAlertConfig(payload: any) {
    return createAction(this.SELECT_ALERT_CONFIG, payload);
  },

  updateAlertConfig(payload: any, scope: string) {
    return createAction(this.UPDATE_ALERT_CONFIG, payload, false, { scope });
  },

  addAlert(payload: any) {
    return createAction(this.ADD_ALERT, payload);
  },

  fetchAlerts(skip: string, take: string, meta: Record<string, any> = {}) {
    return createAction(this.FETCH_ALERTS, { skip, take }, false,  meta);
  },

  setAlertIsActive(state: boolean) {
    return createAction(this.SET_ALERT_IS_ACTIVE, state);
  },
  selectAlertsByConfigId(alertConfigId: string| null) {
    return createAction(this.SELECT_ALERTS_BY_CONFIG_ID, { alertConfigId });
  }
};

export default AlertConfigActions;
