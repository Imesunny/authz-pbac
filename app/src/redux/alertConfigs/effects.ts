import api from "@/utilities/api";
import { delToModel, getToModel, postToModel, putToModel } from "@/utilities/effectUtility";
import { AlertConfigModel } from "./models/alertConfig";
import AlertResponseModel from "./models/alertResponseModel";

export default class AlertConfigsEffects {
    static getAlertConfigs(farmId: string) {
        return getToModel(AlertConfigModel, api.ALERT_CONFIG.replace(":alertConfigId", farmId));
    }

    static addAlertConfig(payload: AlertConfigModel) {
        return postToModel(AlertConfigModel, api.ALERT_CONFIGS, payload);
    }

    static deleteAlertConfig(alertConfigId: string) {
        return delToModel(AlertConfigModel, api.ALERT_CONFIG.replace(":alertConfigId", alertConfigId));
    }

    static updateAlertConfig(payload: { id: string, data: Partial<AlertConfigModel> }) {
        return putToModel(AlertConfigModel, api.ALERT_CONFIG.replace(":alertConfigId", payload.id), payload.data);
    }

    static getAlerts(farmId: string, skip: string, take: string) {
        return getToModel(AlertResponseModel, api.ALERTS, { farmId ,skip,take});
    }
}