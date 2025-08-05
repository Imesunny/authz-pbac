import { createSelector } from "@reduxjs/toolkit";
import { RootState } from "../store";
import {
  groupByUILabel,
  mergeObjects,
  polyhouseDenormalizeSchema,
} from "./Schema";
import { normalizeData } from "@/types/normalize";
import { Lifecycle, Polyhouse, Sensor } from "@/pages/polyhouse/types";
import {
  makeSelectErrorModel,
  makeSelectFieldErrors,
} from "../error/errorSelector";

export default class PolyhouseSelectors {
  static SelectPolyhouseList = (state: RootState): normalizeData =>
    state?.polyhouses?.polyhouses;

  static SelectFarmLifecycleList = (state: RootState): Lifecycle[] =>
    state?.polyhouses?.farmLifeCycles;

  static SelectDenormalizePolyhouse = createSelector(
    (state) => state?.polyhouses?.polyhouses,
    (normalizedPolyhouses) =>
      polyhouseDenormalizeSchema(normalizedPolyhouses) || []
  );

  static SelectSelectedPolyhouse = (state: RootState) =>
    state?.polyhouses?.selectedPolyhouse;

  static SelectPolyhouseByPolyhouseId = (
    state: RootState,
    polyhouseId: string
  ) => {
    const { polyhouses } = state?.polyhouses;

    const polyhouse = polyhouses?.entities?.polyhouses
      ? polyhouses.entities.polyhouses[polyhouseId]
      : {};

    return polyhouse;
  };

  static SelectSelectedNursery = (state: RootState) =>
    state?.polyhouses?.selectedNursery;
  static SelectSensors = (state: RootState) => state?.polyhouses?.sensors;
  static SelectAllSensorTypes = (state: RootState) =>
    state?.polyhouses?.allSensorTypes;
  static SelectComponents = (state: RootState) => state?.polyhouses?.components;
  static SelectSelectedZone = (state: RootState) =>
    state?.polyhouses?.selectedZone;

  static SelectSensorData = (state: RootState) => state?.polyhouses?.sensorData;

  static SelectSensorNurseryData = (state: RootState) =>
    state?.polyhouses?.nurserySensorData;

  static SelectNurseryComponentData = (state: RootState) =>
    state?.polyhouses?.nurseryComponentData;

  static SelectSensorZoneData = (state: RootState) =>
    state?.polyhouses?.zoneSensorData;

  static SelectZoneComponentData = (state: RootState) =>
    state?.polyhouses?.zoneComponentData;

  static SelectDosingSensorsForGraph = (state: RootState) => {
    if (state?.polyhouses?.dosingSensors)
      return groupByUILabel(state?.polyhouses?.dosingSensors);
    else null;
  };

  static SelectZoneSensorsForGraph = (state: RootState) => {
    return mergeObjects(
      state?.polyhouses?.zoneSensorData,
      state?.polyhouses?.dosingSensors
        ? groupByUILabel(state?.polyhouses?.dosingSensors)
        : null
    );
  };

  static SelectNurserySensorsForGraph = (state: RootState) => {
    return mergeObjects(
      state?.polyhouses?.nurserySensorData,
      state?.polyhouses?.dosingSensors
        ? groupByUILabel(state?.polyhouses?.dosingSensors)
        : null
    );
  };

  static SelectComponentData = (state: RootState) =>
    state?.polyhouses?.componentData;

  static SelectBatchCount = (state: RootState) => state?.polyhouses?.batchCount;

  static SelectSensorName = (state: RootState) =>
    state?.polyhouses?.selectedSensorName;

  static SelectNormalGraph = (state: RootState) => state?.polyhouses?.graph;

  static SelectGraph = (state: RootState) => state?.polyhouses?.graph;

  static SelectDosingSensors = (state: RootState) =>
    state?.polyhouses?.dosingSensors;

  static SelectIsManualSensorPresent = (state: RootState) =>
    state?.polyhouses?.isManualSensorPresent;

  static SelectLifeCycles = (state: RootState) =>
    state?.polyhouses?.lifeCycles || [];

  static SelectLifeCycleByInstanceId = (
    state: RootState,
    instanceId: string | undefined
  ) => {
    const { lifeCycles } = state?.polyhouses;

    const lifeCycle = lifeCycles
      ? lifeCycles.find(
          (lifeCycle: Lifecycle) => lifeCycle.workflowInstanceId === instanceId
        )
      : {};

    return lifeCycle;
  };

  static SelectPolyhouseOptions = createSelector(
    this.SelectDenormalizePolyhouse,
    (polyhouses: Polyhouse[]) => {
      let polyhouseList: any[] = [];

      if (polyhouses) {
        polyhouseList = polyhouses.map((polyhouse) => {
          return {
            label: polyhouse.name,
            value: polyhouse.polyhouseId,
          };
        });
      }

      return polyhouseList;
    }
  );

  static SelectZoneOptions = createSelector(
    this.SelectSelectedPolyhouse,
    (polyhouse: Polyhouse) => {
      let zoneList: any[] = [];

      if (polyhouse && polyhouse.zones) {
        zoneList = polyhouse.zones.map((zone) => {
          return {
            label: zone.name,
            value: zone.zoneId,
          };
        });
      }

      return zoneList;
    }
  );

  static SelectNurseryOptions = createSelector(
    this.SelectSelectedPolyhouse,
    (polyhouse: Polyhouse) => {
      let nurseryList: any[] = [];

      if (polyhouse && polyhouse.nurseries) {
        nurseryList = polyhouse.nurseries.map((nursery) => {
          return {
            label: nursery.name,
            value: nursery.nurseryId,
          };
        });
      }

      return nurseryList;
    }
  );

  static SelectFieldErrors = createSelector(
    makeSelectErrorModel(),
    makeSelectFieldErrors(),
    (_, fieldErrors) => fieldErrors
  );

  static findSensorInComponentData = (componentData: any, sensorId: string) => {
    if (!componentData) return null;

    for (const key in componentData) {
      const components = componentData[key];
      const foundSensor = components.find(
        (component: Sensor) => component.sensorId === sensorId
      );
      if (foundSensor) {
        return foundSensor;
      }
    }

    return null;
  };

  static SelectSensorById = (sensorId: string) =>
    createSelector(
      this.SelectNurseryComponentData,
      this.SelectZoneComponentData,
      this.SelectComponentData,
      (nurseryComponentData, zoneComponentData, componentData) => {
        const sensorFromNursery = this.findSensorInComponentData(
          nurseryComponentData,
          sensorId
        );
        if (sensorFromNursery)
          return { sensor: sensorFromNursery, source: "nurseryComponentData" };

        const sensorFromZone = this.findSensorInComponentData(
          zoneComponentData,
          sensorId
        );
        if (sensorFromZone)
          return { sensor: sensorFromZone, source: "zoneComponentData" };

        const sensorFromComponent = this.findSensorInComponentData(
          componentData,
          sensorId
        );
        if (sensorFromComponent)
          return { sensor: sensorFromComponent, source: "componentData" };
      }
    );

  static SelectIsLifeCycleRefresh = (state: RootState) => {
    return state?.polyhouses?.isLifecycleRefresh;
  };

  static SelectCurrentWorkflowInstanceId = (state: RootState) => {
    return state?.polyhouses?.currentWorkflowInstanceId;
  };
}
