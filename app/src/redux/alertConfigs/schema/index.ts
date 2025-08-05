import { normalizeData } from "@/types/normalize";
import { denormalize, normalize, schema } from "normalizr";
import { AlertConfig } from "@/pages/alertConfigs/types";

const alertConfigList = new schema.Entity("alertConfigs", {}, { idAttribute: "alertConfigId" });
const alertConfigListSchema = [alertConfigList];

export const alertConfigNormalizeSchema = (data: normalizeData) =>
  normalize(data, alertConfigListSchema);

export const addAlertConfigNormalizedSchema = (
  data: normalizeData,
  newEntry: AlertConfig
) => {
  if (!data) return normalize([newEntry], alertConfigListSchema);
  const { result, entities } = data;
  if (result && entities) {
    const resultArray = Array.isArray(result) ? result : [result];
    return {
      result: [newEntry.alertConfigId, ...resultArray],
      entities: { alertConfigs: { [newEntry.alertConfigId]: newEntry, ...entities.alertConfigs } },
    };
  }
  return data;
};

export const alertConfigDenormalizeSchema = (data: normalizeData) => {
  if (!data) return null;

  const { result, entities } = data;
  if (result && entities) return denormalize(result, alertConfigListSchema, entities);
  return [];
};
