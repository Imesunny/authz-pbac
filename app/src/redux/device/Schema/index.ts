import { DeviceWorkflow } from "@/pages/devices/deviceWorkflows/type";
import { normalizeData } from "@/types/normalize";
import { denormalize, normalize, schema } from "normalizr";

const deviceWorkflowList = new schema.Entity(
  "workflows",
  {},
  { idAttribute: "id" }
);
const deviceWorkflowListSchema = [deviceWorkflowList];

export const deviceWorkflowNormalizeSchema = (data: normalizeData) =>
  normalize(data, deviceWorkflowListSchema);

export const addDeviceWorkflowNormalizedSchema = (
  data: normalizeData,
  newEntry: DeviceWorkflow
) => {
  if (!data || Object.keys(data).length === 0)
    return normalize([newEntry], deviceWorkflowListSchema);
  const { result, entities } = data;
  if (result && entities) {
    const resultArray = Array.isArray(result) ? result : [result];
    return {
      result: [newEntry.id, ...resultArray],
      entities: {
        deviceWorkflows: {
          [newEntry.id]: newEntry,
          ...entities.deviceWorkflows,
        },
      },
    };
  }
  return data;
};

export const deviceWorkflowDenormalizeSchema = (data: normalizeData) => {
  if (!data) return null;

  const { result, entities } = data;
  if (result && entities)
    return denormalize(result, deviceWorkflowListSchema, entities);
  return [];
};
