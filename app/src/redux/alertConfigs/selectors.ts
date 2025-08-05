import { alertConfigDenormalizeSchema } from "./schema";
import { RootState } from "../store";

export default class AlertConfigsSelectors {
  static SelectAlertConfigs(state: RootState){
    return alertConfigDenormalizeSchema(state?.alertConfigs?.alertConfigs);
  }

  static selectAlerts(state: RootState){
    return state?.alertConfigs?.alerts;
  }

  static selectAlertsInNotification(state: RootState){
    return state?.alertConfigs?.alertsInNotification;
  }

  static selectTotalAlerts(state: RootState){
    return state?.alertConfigs?.totalAlerts;
  }
  static selectSelectedAlertConfig(state: RootState){
    return state?.alertConfigs?.selectedAlertConfig;
  }

  static selectNormalizedAlertConfigs(state: RootState){
    return state?.alertConfigs?.alertConfigs?.entities?.alertConfigs;
  }

  static selectAlertConfigById(state: RootState, id: string){
    return state?.alertConfigs?.alertConfigs?.entities?.alertConfigs[id];
  }

  static selectIsAlertActive(state: RootState){
    return state?.alertConfigs?.alertIsActive;
  }

  static selectSelectedAlertLogs(state: RootState){
    return state?.alertConfigs?.selectedAlerts;
  }
}
