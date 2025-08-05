import { createSelector } from "@reduxjs/toolkit";
import { groupByUILabel } from "../polyhouse/Schema";
import { RootState } from "../store";
// import { Sensor } from "@/pages/polyhouse/types";
import FarmCostModal from "./models/farmCostModal";

export default class DashboardSelectors {
  static SelectHarvestedBreakup = (state: RootState) =>
    state?.dashboard?.harvestedBreakup;

  static SelectBatchHarvest = (state: RootState) =>
    state?.dashboard?.batchHarvest;

  static SelectFarmMetrics = (state: RootState) =>
    state?.dashboard?.farmMetrics;

  static SelectFarmUtilizationBasedOnCrops = (state: RootState) =>
    state?.dashboard?.farmUtilizationBasedOnCrops;

  static SelectFarmUtilizationBasedOnStages = (state: RootState) =>
    state?.dashboard?.farmUtilizationBasedOnStages;

  static SelectMortalityRate = (state: RootState) =>
    state?.dashboard?.mortalityRate;

  static SelectDashBoardTasks = (state: RootState) =>
    state?.dashboard?.dashboardTasks;

  static SelectSensors = (state: RootState) =>
    state?.dashboard?.polyhouseSensors;

  static SelectFarmCost = (state: RootState): FarmCostModal =>
    state?.dashboard?.farmCost;

  static SelectPolygon = (state: RootState): FarmCostModal =>
    state?.dashboard?.polygon;

  static SelectNdviHistory = (state: RootState): FarmCostModal =>
    state?.dashboard?.ndviHistory;

  static SelectNdviMap = (state: RootState): FarmCostModal =>
    state?.dashboard?.ndviMap;

  static SelectWeatherStation = (state: RootState): any[] =>
    state?.dashboard?.weatherStation;
  static SelectWeatherStationGraph = (state: RootState) =>
    state?.dashboard?.weatherStationGraph;
  static SelectLayer = (state: RootState): FarmCostModal =>
    state?.dashboard?.layer;

  static SelectPolyhouseSensors = (polyhouseId: string) =>
    createSelector(this.SelectSensors, (polyhouseSensors) => {
      return polyhouseSensors?.[polyhouseId]
        ? groupByUILabel(polyhouseSensors[polyhouseId])
        : null;
    });
}
