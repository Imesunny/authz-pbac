import { createAction } from "@/utilities/actionUtility";

const DashboardActions = {
  REQUEST_HARVESTED_BREAKUP: "farms/REQUEST_HARVESTED_BREAKUP",
  REQUEST_HARVESTED_BREAKUP_FINISHED:
    "farms/REQUEST_HARVESTED_BREAKUP_FINISHED",
  REQUEST_BATCH_HARVEST: "farms/REQUEST_BATCH_HARVEST",
  REQUEST_BATCH_HARVEST_FINISHED: "farms/REQUEST_BATCH_HARVEST_FINISHED",
  REQUEST_FARM_METRICS: "farms/REQUEST_FARM_METRICS",
  REQUEST_FARM_METRICS_FINISHED: "farms/REQUEST_FARM_METRICS_FINISHED",
  REQUEST_FARM_UTILIZATION_ON_CROPS: "farms/REQUEST_FARM_UTILIZATION_ON_CROPS",
  REQUEST_FARM_UTILIZATION_ON_CROPS_FINISHED:
    "farms/REQUEST_FARM_UTILIZATION_ON_CROPS_FINISHED",
  REQUEST_FARM_UTILIZATION_ON_STAGES:
    "farms/REQUEST_FARM_UTILIZATION_ON_STAGES",
  REQUEST_FARM_UTILIZATION_ON_STAGES_FINISHED:
    "farms/REQUEST_FARM_UTILIZATION_ON_STAGES_FINISHED",
  REQUEST_MORTALITY_RATE: "farms/REQUEST_MORTALITY_RATE",
  REQUEST_MORTALITY_RATE_FINISHED: "farms/REQUEST_MORTALITY_RATE_FINISHED",

  REQUEST_DASHBOARD_TASKS: "farms/REQUEST_DASHBOARD_TASKS",
  REQUEST_DASHBOARD_TASKS_FINISHED: "farms/REQUEST_DASHBOARD_TASKS_FINISHED",
  REQUEST_POLYHOUSE_SENSORS: "farms/REQUEST_POLYHOUSE_SENSORS",
  REQUEST_POLYHOUSE_SENSORS_FINISHED:
    "farms/REQUEST_POLYHOUSE_SENSORS_FINISHED",

  REQUEST_FARM_COST: "farms/REQUEST_FARM_COST",
  REQUEST_FARM_COST_FINISHED: "farms/REQUEST_FARM_COST_FINISHED",
  REQUEST_POLYGON: "farms/REQUEST_POLYGON",
  REQUEST_POLYGON_FINISHED: "farms/REQUEST_POLYGON_FINISHED",

  REQUEST_NDVI_IMAGES: "farms/REQUEST_NDVI_IMAGES",
  REQUEST_NDVI_IMAGES_FINISHED: "farms/REQUEST_NDVI_IMAGES_FINISHED",

  REQUEST_NDVI_HISTORICAL_DATA: "farms/REQUEST_NDVI_HISTORICAL_DATA",
  REQUEST_NDVI_HISTORICAL_DATA_FINISHED:
    "farms/REQUEST_NDVI_HISTORICAL_DATA_FINISHED",

  UPDATE_WEATHER_STATION_DATA_BY_SSE:
    "farms/UPDATE_WEATHER_STATION_DATA_BY_SSE",
  REQUEST_WEATHER_STATION_DATA: "farms/REQUEST_WEATHER_STATION_DATA",
  REQUEST_WEATHER_STATION_DATA_FINISHED:
    "farms/REQUEST_WEATHER_STATION_DATA_FINISHED",

  REQUEST_WEATHER_STATION_GRAPH_DATA:
    "farms/REQUEST_WEATHER_STATION_GRAPH_DATA",
  REQUEST_WEATHER_STATION_GRAPH_DATA_FINISHED:
    "farms/REQUEST_WEATHER_STATION_GRAPH_DATA_FINISHED",
  REQUEST_LAYER_MAPPING: "farms/REQUEST_LAYER_MAPPING",
  REQUEST_LAYER_MAPPING_FINISHED: "farms/REQUEST_LAYER_MAPPING_FINISHED",
  UPDATE_WEATHER_DATA_LOCALLY: "farms/UPDATE_WEATHER_DATA_LOCALLY",

  requestLayerMapping(layer: string) {
    return createAction(this.REQUEST_LAYER_MAPPING, layer);
  },

  requestPolygon() {
    return createAction(this.REQUEST_POLYGON);
  },

  requestNdviImages(
    startTime?: number,
    endTime?: number,
    callAfterRequestSuccess?: () => void
  ) {
    return createAction(this.REQUEST_NDVI_IMAGES, {
      startTime,
      endTime,
      callAfterRequestSuccess,
    });
  },

  requestNdviHistoricalData(startTime?: number, endTime?: number) {
    return createAction(this.REQUEST_NDVI_HISTORICAL_DATA, {
      startTime,
      endTime,
    });
  },

  requestPolyhouseSensor(deviceId: string) {
    return createAction(this.REQUEST_POLYHOUSE_SENSORS, deviceId);
  },

  requestMortalityRate(farmId: string) {
    return createAction(this.REQUEST_MORTALITY_RATE, farmId);
  },

  requestDashboardTasks(farmId: string) {
    return createAction(this.REQUEST_DASHBOARD_TASKS, farmId);
  },

  requestFarmUtilizationOnStages(farmId: string) {
    return createAction(this.REQUEST_FARM_UTILIZATION_ON_STAGES, farmId);
  },

  requestFarmUtilizationOnCrops(farmId: string) {
    return createAction(this.REQUEST_FARM_UTILIZATION_ON_CROPS, farmId);
  },

  requestHarvestedBreakup(farmId: string) {
    return createAction(this.REQUEST_HARVESTED_BREAKUP, farmId);
  },

  requestBatchHarvest(farmId: string) {
    return createAction(this.REQUEST_BATCH_HARVEST, farmId);
  },

  requestFarmMetrics(farmId: string) {
    return createAction(this.REQUEST_FARM_METRICS, farmId);
  },

  requestFarmCost(farmId: string) {
    return createAction(this.REQUEST_FARM_COST, farmId);
  },
  requestWeatherStation(farmId?: string) {
    return createAction(this.REQUEST_WEATHER_STATION_DATA, farmId);
  },
  updateWeatherStationBySSE(data: any) {
    return createAction(this.UPDATE_WEATHER_STATION_DATA_BY_SSE, data);
  },
  updateWeatherStationByLocally(data: any) {
    return createAction(this.UPDATE_WEATHER_DATA_LOCALLY, data);
  },
  requestWeatherStationGraphData(payload: {
    sensorId: string;
    duration: number;
    parameterId: string;
    isCumulative?: boolean;
    isStacked?: boolean;
  }) {
    return createAction(this.REQUEST_WEATHER_STATION_GRAPH_DATA, payload);
  },
};
export default DashboardActions;
