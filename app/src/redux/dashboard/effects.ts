import api from "@/utilities/api";
import { getToModel } from "@/utilities/effectUtility";
import HarvestedBreakupModel from "./models/harvestedBreakupModel";
import FarmUtilizationBasedOnCropsModel from "./models/farmUtilizationBasedOnCropsModel";
import FarmUtilizationBasedOnStagesModel from "./models/farmUtilizationBasedOnStagesModel";
import MortalityRateModel from "./models/mortalityRateModel";
import DashboardTasksModal from "./models/dashboardTasks";
import BatchHarvestModel from "./models/batchHarvestModel";
import FarmMetricsModel from "./models/farmMetricsModel";
import DashboardPolyhouseModal from "./models/dashboardPolyhouseModal";
import FarmCostModal from "./models/farmCostModal";
import PolygonModel from "./models/polygonModel";
import FarmSelectors from "../farm/farmSelectors";
import { store } from "../store";
import NdviMapModel from "./models/ndviMapModel";
import NdviHistoricalDataModel from "./models/ndviHistoricalDataModel";
import WeatherSensor from "./models/weatherSensorModel";
import WeatherSensorGraphModel from "./models/weatherSensorGraphModel";
import LayerModal from "./models/layerModal";

export default class DashboardEffects {
  static getHarvestedBreakup(farmId: string) {
    return getToModel(
      HarvestedBreakupModel,
      api.HARVESTED_BREAKUP.replace(":farmId", farmId)
    );
  }

  static getBatchHarvest(farmId: string) {
    return getToModel(
      BatchHarvestModel,
      api.BATCH_HARVESTED.replace(":farmId", farmId)
    );
  }

  static getFarmMetrics(farmId: string) {
    return getToModel(
      FarmMetricsModel,
      api.FARM_METRICS.replace(":farmId", farmId)
    );
  }

  static getFarmUtilizationBasedOnCrops(farmId: string) {
    return getToModel(
      FarmUtilizationBasedOnCropsModel,
      api.FARM_UTILIZATION_ON_CROPS.replace(":farmId", farmId)
    );
  }

  static getFarmUtilizationBasedOnStages(farmId: string) {
    return getToModel(
      FarmUtilizationBasedOnStagesModel,
      api.FARM_UTILIZATION_ON_STAGES.replace(":farmId", farmId)
    );
  }

  static getMortalityRate(farmId: string) {
    return getToModel(
      MortalityRateModel,
      api.MORTALITY_RATE.replace(":farmId", farmId)
    );
  }

  static getDashboardTasks(farmId: string) {
    return getToModel(
      DashboardTasksModal,
      api.DASHBOARD_TASKS.replace(":farmId", farmId)
    );
  }

  static getPolyhouseSensors(deviceId: string) {
    return getToModel(
      DashboardPolyhouseModal,
      api.POLYHOUSE_SENSOR.replace(":deviceId", deviceId)
    );
  }
  static getFarmCost(farmId: string) {
    return getToModel(
      FarmCostModal,
      api.COST_MANAGEMENT.replace(":farmId", farmId)
    );
  }

  static getPolygon() {
    return getToModel(
      PolygonModel,
      api.FARM_POLYGON.replace(
        ":farmId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      )
    );
  }

  static getNDVIHistory(payload?: { startTime?: number; endTime?: number }) {
    return getToModel(
      NdviHistoricalDataModel,
      api.NDVI_HISTORY.replace(
        ":farmId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      )
        .replace(
          ":startDate",
          payload?.startTime !== undefined ? String(payload.startTime) : ""
        )
        .replace(
          ":endDate",
          payload?.endTime !== undefined ? String(payload.endTime) : ""
        )
    );
  }

  static getNDVIMap(startTime?: number, endTime?: number) {
    if (startTime && endTime) {
      return getToModel(
        NdviMapModel,
        `${api.NDVI_MAP.replace(
          ":farmId",
          FarmSelectors.SelectSelectedFarmId(store.getState())
        )}?startDate=${startTime}&endDate=${endTime}`
      );
    }

    return getToModel(
      NdviMapModel,
      api.NDVI_MAP.replace(
        ":farmId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      )
    );
  }
  static getWeatherStation(farmId: string) {
    return getToModel(
      WeatherSensor,
      api.WEATHER_STATION.replace(
        ":zoneId",
        farmId || FarmSelectors.SelectSelectedFarmId(store.getState())
      )
    );
  }
  static getWeatherStationGraphData(payload: any) {
    return getToModel(
      WeatherSensorGraphModel,
      api.WEATHER_STATION_GRAPH.replace(
        ":zoneId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      )
        .replace(":duration", payload.duration)
        .replace(":parameterId", payload.parameterId)
        .replace(":sensorId", payload.sensorId)
        .replace(":isCumulative", payload.isCumulative || "false")
        .replace(":isStacked", payload.isStacked || "false")
    );
  }

  static getMapLayer(url: string) {
    return getToModel(
      LayerModal,
      api.MAP_LAYER.replace(
        ":farmId",
        FarmSelectors.SelectSelectedFarmId(store.getState())
      ).replace(":url", url)
    );
  }
}
