import { normalizeData } from "@/types/normalize";
import { denormalize, normalize, schema } from "normalizr";

const saleList = new schema.Entity("sales", {}, { idAttribute: "id" });
const saleListSchema = [saleList];

export const saleNormalizeSchema = (data: normalizeData) =>
  normalize(data, saleListSchema);

export const saleDenormalizeSchema = (data: normalizeData) => {
  if (!data) return null;

  const { result, entities } = data;
  if (result && entities) return denormalize(result, saleListSchema, entities);
  return [];
};
