import { Polyhouse, Sensor } from "@/pages/polyhouse/types";
import { normalizeData } from "@/types/normalize";
import { denormalize, normalize, schema } from "normalizr";

const polyhouseList = new schema.Entity(
  "polyhouses",
  {},
  { idAttribute: "polyhouseId" }
);
const polyhouseListSchema = [polyhouseList];

export const polyhouseNormalizeSchema = (data: normalizeData) =>
  normalize(data, polyhouseListSchema);

export const addPolyhouseNormalizedSchema = (
  data: normalizeData,
  newEntry: Polyhouse
) => {
  if (!data) return normalize([newEntry], polyhouseListSchema);
  const { result, entities } = data;
  if (result && entities) {
    const resultArray = Array.isArray(result) ? result : [result];
    return {
      result: [newEntry.polyhouseId, ...resultArray],
      entities: {
        polyhouses: {
          [newEntry.polyhouseId]: newEntry,
          ...entities.polyhouses,
        },
      },
    };
  }
  return data;
};

export const polyhouseDenormalizeSchema = (data: normalizeData) => {
  if (!data) return null;

  const { result, entities } = data;
  if (result && entities)
    return denormalize(result, polyhouseListSchema, entities);
  return [];
};

export const groupByUILabel = (sensorData: Sensor[]) => {
  const groupedData: any = {};

  sensorData.forEach((sensor: { parameters: any[] }) => {
    sensor.parameters.forEach((parameter) => {
      const { uiLabel } = parameter;

      if (!groupedData[uiLabel]) {
        groupedData[uiLabel] = [];
      }

      groupedData[uiLabel].push({
        ...sensor,
        count: groupedData[uiLabel].length + 1,
      });
    });
  });

  return groupedData;
};

export const groupByTypeAndUILabel = (sensorData: Sensor[]) => {
  const groupedData: any = {};

  sensorData.forEach(
    (sensor: { parameters: any[]; sensorComponent: string }) => {
      sensor.parameters.forEach((parameter) => {
        const { uiLabel } = parameter;

        if (!groupedData[sensor.sensorComponent]) {
          groupedData[sensor.sensorComponent] = {};
        }
        if (!groupedData[sensor.sensorComponent][uiLabel]) {
          groupedData[sensor.sensorComponent][uiLabel] = [];
        }

        groupedData[sensor.sensorComponent][uiLabel].push({
          ...sensor,
          count: groupedData[sensor.sensorComponent][uiLabel].length + 1,
        });
      });
    }
  );

  return groupedData;
};

export const filterDosingSensor = (sensors: Sensor[]) => {
  const requiredSensorComponent = "WATER_SENSOR";
  const dosingSensors: Sensor[] = [];
  const sensorWithoutDosing: Sensor[] = [];
  let isManualSensorPresent = false;

  if (!Array.isArray(sensors))
    return { sensorWithoutDosing, dosingSensors, isManualSensorPresent };

  sensors.forEach((sensor: Sensor) => {
    if (sensor.isManual) isManualSensorPresent = true;
    if (sensor.sensorComponent.includes(requiredSensorComponent))
      dosingSensors.push(sensor);
    else sensorWithoutDosing.push(sensor);
  });

  return { sensorWithoutDosing, dosingSensors, isManualSensorPresent };
};

export const mergeObjects = (
  obj1: { [k: string]: Sensor[] } | null,
  obj2: { [k: string]: Sensor[] } | null
) => {
  const merged: { [key: string]: Sensor[] } = {};

  if (!obj1 && !obj2) return null;
  if (!obj1) return obj2;
  if (!obj2) return obj1;

  const keys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);

  keys.forEach((key) => {
    merged[key] = [...(obj1[key] || []), ...(obj2[key] || [])];
  });

  return merged;
};
