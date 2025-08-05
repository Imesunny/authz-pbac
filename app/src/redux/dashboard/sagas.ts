import { all, call, cancel, put, select, takeEvery } from "redux-saga/effects";
import { runEffect } from "@/utilities/actionUtility";
import { SagaAction } from "@/types/redux";
import DashboardActions from "./action";
import DashboardEffects from "./effects";
import DashboardSelectors from "./dashboardSelector";
import FarmSelectors from "../farm/farmSelectors";
import { Parameter, Sensor } from "@/pages/polyhouse/types";
import { resultHasError } from "@/utilities/onError";
import ErrorModel from "@/models/error/errorModel";

function* REQUEST_HARVESTED_BREAKUP(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getHarvestedBreakup,
    action.payload
  );
}

function* REQUEST_BATCH_HARVEST(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getBatchHarvest,
    action.payload
  );
}

function* REQUEST_FARM_METRICS(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getFarmMetrics,
    action.payload
  );
}

function* REQUEST_FARM_UTILIZATION_ON_CROPS(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getFarmUtilizationBasedOnCrops,
    action.payload
  );
}

function* REQUEST_FARM_UTILIZATION_ON_STAGES(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getFarmUtilizationBasedOnStages,
    action.payload
  );
}

function* REQUEST_MORTALITY_RATE(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getMortalityRate,
    action.payload
  );
}

function* REQUEST_DASHBOARD_TASKS(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getDashboardTasks,
    action.payload
  );
}

function* REQUEST_POLYHOUSE_SENSORS(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getPolyhouseSensors,
    action.payload
  );
}

function* REQUEST_FARM_COST(action: SagaAction) {
  yield call(runEffect, action, DashboardEffects.getFarmCost, action.payload);
}

function* REQUEST_POLYGON(action: SagaAction) {
  yield call(runEffect, action, DashboardEffects.getPolygon);
}

function* REQUEST_NDVI_HISTORICAL_DATA(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getNDVIHistory,
    action.payload
  );
}

function* REQUEST_NDVI_IMAGES(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    DashboardEffects.getNDVIMap,
    action.payload.startTime,
    action.payload.endTime
  );

  if (action.payload?.callAfterRequestSuccess)
    action.payload.callAfterRequestSuccess();

  if (resultHasError(result as ErrorModel)) yield cancel();
}
function* REQUEST_WEATHER_STATION_DATA(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getWeatherStation,
    action.payload
  );
}
function* REQUEST_WEATHER_STATION_GRAPH_DATA(action: SagaAction) {
  yield call(
    runEffect,
    action,
    DashboardEffects.getWeatherStationGraphData,
    action.payload
  );
}

function* REQUEST_LAYER_MAPPING(action: SagaAction) {
  yield call(runEffect, action, DashboardEffects.getMapLayer, action.payload);
}

function* UPDATE_WEATHER_STATION_DATA_BY_SSE(action: SagaAction): Generator {
  const weatherData = yield select(DashboardSelectors.SelectWeatherStation);
  const farmId: string = yield select(FarmSelectors.SelectSelectedFarmId);

  if (
    action.payload.farm.id === farmId &&
    weatherData &&
    Array.isArray(weatherData) &&
    weatherData.length !== 0
  ) {
    const data = action.payload.events[0].payload;

    if (data && Array.isArray(data) && data.length !== 0) {
      const updatedWeatherData = weatherData.map((sensor: Sensor) => {
        const updatedParameters = sensor.parameters.map(
          (parameter: Parameter) => {
            const parameterData = data.find(
              (item: any) =>
                item.parameter === parameter.parameterId &&
                sensor.sensorId === item.sensorId
            );

            if (parameterData) {
              return {
                ...parameter,
                currentValue: parameterData.value,
              };
            }

            return parameter;
          }
        );

        return {
          ...sensor,
          parameters: updatedParameters,
        };
      });

      yield put(
        DashboardActions.updateWeatherStationByLocally(updatedWeatherData)
      );
    }
  }
}

export default function* rootSaga() {
  yield all([
    takeEvery(
      DashboardActions.REQUEST_HARVESTED_BREAKUP,
      REQUEST_HARVESTED_BREAKUP
    ),
    takeEvery(DashboardActions.REQUEST_BATCH_HARVEST, REQUEST_BATCH_HARVEST),
    takeEvery(DashboardActions.REQUEST_FARM_METRICS, REQUEST_FARM_METRICS),
    takeEvery(
      DashboardActions.REQUEST_FARM_UTILIZATION_ON_CROPS,
      REQUEST_FARM_UTILIZATION_ON_CROPS
    ),
    takeEvery(
      DashboardActions.REQUEST_FARM_UTILIZATION_ON_STAGES,
      REQUEST_FARM_UTILIZATION_ON_STAGES
    ),
    takeEvery(DashboardActions.REQUEST_MORTALITY_RATE, REQUEST_MORTALITY_RATE),
    takeEvery(
      DashboardActions.REQUEST_DASHBOARD_TASKS,
      REQUEST_DASHBOARD_TASKS
    ),
    takeEvery(
      DashboardActions.REQUEST_POLYHOUSE_SENSORS,
      REQUEST_POLYHOUSE_SENSORS
    ),
    takeEvery(DashboardActions.REQUEST_FARM_COST, REQUEST_FARM_COST),

    takeEvery(DashboardActions.REQUEST_POLYGON, REQUEST_POLYGON),
    takeEvery(
      DashboardActions.REQUEST_NDVI_HISTORICAL_DATA,
      REQUEST_NDVI_HISTORICAL_DATA
    ),

    takeEvery(DashboardActions.REQUEST_NDVI_IMAGES, REQUEST_NDVI_IMAGES),
    takeEvery(
      DashboardActions.REQUEST_WEATHER_STATION_DATA,
      REQUEST_WEATHER_STATION_DATA
    ),
    takeEvery(
      DashboardActions.REQUEST_WEATHER_STATION_GRAPH_DATA,
      REQUEST_WEATHER_STATION_GRAPH_DATA
    ),
    takeEvery(DashboardActions.REQUEST_LAYER_MAPPING, REQUEST_LAYER_MAPPING),
    takeEvery(
      DashboardActions.UPDATE_WEATHER_STATION_DATA_BY_SSE,
      UPDATE_WEATHER_STATION_DATA_BY_SSE
    ),
  ]);
}
