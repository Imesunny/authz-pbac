import { normalizeData } from "@/types/normalize";
import { denormalize, normalize, schema } from "normalizr";

const customerList = new schema.Entity("customers", {}, { idAttribute: "id" });
const customerListSchema = [customerList];

export const customerNormalizeSchema = (data: normalizeData) =>
  normalize(data, customerListSchema);

export const customerDenormalizeSchema = (data: normalizeData) => {
  if (!data) return null;

  const { result, entities } = data;
  if (result && entities)
    return denormalize(result, customerListSchema, entities);
  return [];
};
