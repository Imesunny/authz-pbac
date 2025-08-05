import { all, call, cancel, put, select, takeEvery } from "redux-saga/effects";
import PolyhouseActions from "./action";
import { createAction, runEffect } from "@/utilities/actionUtility";
import PolyhouseEffects from "./effects";
import { SagaAction } from "@/types/redux";
import {
  Graph,
  Lifecycle,
  Parameter,
  Polyhouse,
  Schedule,
  Sensor,
} from "@/pages/polyhouse/types";
import FarmSelectors from "../farm/farmSelectors";
import PolyhouseSelectors from "./polyhouseSelectors";
import { Farm, Nursery, Zone } from "@/pages/farm/types";
import { errorDetail, errorModel } from "@/types/error";
import { normalizeData } from "@/types/normalize";
import { resultHasError } from "@/utilities/onError";
import { successToast } from "@/utilities/toast";
import { router } from "@/routes";
import ErrorModel from "@/models/error/errorModel";
import routePaths from "@/config/routePaths";
import { DEFAULT_DEVICE_VERSION, DEFAULT_PROVIDER } from "@/config/consts";
import { getTranslation } from "@/translation/i18n";
import { calculateDuration } from "@/pages/polyhouse/utils";
import dayjs from "dayjs";
import { dateWithTimeFormat } from "@/pages/polyhouse/utills";
import FarmActions from "../farm/action";
import SensorModel from "./models/sensorModel";
import DeviceActions from "../device/action";
import BreadcrumbActions from "../breadcrumb/action";
// import FarmActions from "../farm/action";

function* updateFarmLocally(updatedPolyhouse: Polyhouse) {
  const farmId: string = yield select(FarmSelectors.SelectSelectedFarmId);
  const farms: normalizeData = yield select(FarmSelectors.SelectFarmList);
  const updatedFarms = {
    entities: {
      farms: {
        ...farms.entities.farms,
        [farmId]: {
          ...farms.entities.farms[farmId],
          polyhouses: farms.entities.farms[farmId].polyhouses.map(
            (polyhouse: Polyhouse) => {
              if (polyhouse.polyhouseId === updatedPolyhouse.polyhouseId)
                return { ...updatedPolyhouse };

              return { ...polyhouse };
            }
          ),
        },
      },
    },
    result: farms.result,
  };
  yield put(FarmActions.updateFarmLocally(null, updatedFarms));
}

function* REQUEST_POLYHOUSES(action: SagaAction) {
  yield call(runEffect, action, PolyhouseEffects.getPolyhouses, action.payload);
}

function* REQUEST_FARM_LIFECYCLE(action: SagaAction) {
  yield call(runEffect, action, PolyhouseEffects.getLifecyclesByFarm);
}

function* REQUEST_POLYHOUSE(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    PolyhouseEffects.getPolyhouse,
    action.payload.polyhouseId
  );
  if (resultHasError(result as ErrorModel)) yield cancel();

  if (action.payload?.callAfterRequestSucess)
    action.payload.callAfterRequestSucess();
}

function* REQUEST_ZONE(action: SagaAction) {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.getZone,
    action.payload.polyhouseId,
    action.payload.zoneId
  );
}

function* REQUEST_NURSERY(action: SagaAction) {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.getNursery,
    action.payload.polyhouseId,
    action.payload.nurseryId
  );
}

function* REQUEST_COMPONENT_DATA_FOR_POLYHOUSE(action: SagaAction) {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.getComponentsForPolyhouse,
    action.payload
  );
}

function* REQUEST_SENSOR_DATA_FOR_POLYHOUSE(action: SagaAction) {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.getSensorsForPolyhouse,
    action.payload.polyhouseId,
    action.payload.deviceId,
    action.payload.params
  );
}

function* REQUEST_SENSOR_DATA_FOR_NURSERY(action: SagaAction) {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.getSensorForNursery,
    action.payload.nurseryId,
    action.payload.deviceId
  );
}

function* REQUEST_COMPONENT_DATA_FOR_NURSERY(action: SagaAction) {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.getComponentForNursery,
    action.payload
  );
}

function* REQUEST_SENSOR_DATA_FOR_ZONE(action: SagaAction) {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.getSensorForZone,
    action.payload.zoneId,
    action.payload.deviceId
  );
}

function* REQUEST_COMPONENT_DATA_FOR_ZONE(action: SagaAction) {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.getComponentForZone,
    action.payload
  );
}

function* REQUEST_LIFE_CYCLE_FOR_POLYHOUSE(action: SagaAction) {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.getLifeCycleForPolyhouse,
    action.payload
  );
}

function* REQUEST_BATCH_COUNT(action: SagaAction) {
  yield call(runEffect, action, PolyhouseEffects.getBatchCount, action.payload);
}

function* REQUEST_GRAPH_DATA(action: SagaAction) {
  const { sensors, duration, paramId, uiLabel } = action.payload;
  for (const sensor of sensors) {
    const selectedParameter = sensor.parameters.find(
      (parameter: Parameter) => parameter.uiLabel === uiLabel
    );
    if (selectedParameter.isGraph) {
      const result: Graph | ErrorModel = yield call(
        runEffect,
        action,
        PolyhouseEffects.getSensorGraphData,
        sensor.sensorId,
        duration,
        paramId,
        selectedParameter.parameterId
      );

      if (resultHasError(result as ErrorModel)) yield cancel();

      if ((result as Graph)?.labels) {
        if ((result as Graph)?.labels) {
          const updatedLabels = (result as Graph).labels.map((label) =>
            dayjs(label).format(dateWithTimeFormat)
          );
          yield put(
            PolyhouseActions.setGraphDataLocally({
              ...(result as Graph),
              labels: updatedLabels,
            })
          );
        }
      }
    }
  }
}

function* UPDATE_POLYHOUSES(action: SagaAction): Generator {
  const farmId: string = yield select(FarmSelectors.SelectSelectedFarmId);
  const result: Polyhouse | ErrorModel = yield call(
    runEffect,
    action,
    PolyhouseEffects.updatePolyhouse,
    farmId,
    action.payload.polyhouseId,
    action.payload.polyhouse
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  const polyhouses: normalizeData = yield select(
    PolyhouseSelectors.SelectPolyhouseList
  );

  let updatedPolyhouses = null;

  if (polyhouses) {
    updatedPolyhouses = {
      entities: {
        polyhouses: {
          ...polyhouses.entities.polyhouses,
          [action.payload.polyhouseId]: result,
        },
      },
      result: polyhouses.result,
    };
  }

  yield put(
    PolyhouseActions.updatePolyhouseLocally(
      result as Polyhouse,
      updatedPolyhouses ? { ...updatedPolyhouses } : null
    )
  );

  yield updateFarmLocally(result as Polyhouse);
  const mappedIds = yield select((state) => state.breadcrumb.mappedIds || {});

  if ("name" in result && "polyhouseId" in result) {
    yield put(
      BreadcrumbActions.setMappedIds({
        ...mappedIds,
        [result.polyhouseId]: result.name,
      })
    );

    yield put(BreadcrumbActions.requestBreadcrumbUrl(window.location.pathname));
  }
}

function* updateScheduleLocally(
  sensorId: string,
  parameterId: string,
  payload: { [k: string]: Schedule }
) {
  const { sensor, source }: { sensor: Sensor; source: string } = yield select(
    PolyhouseSelectors.SelectSensorById(sensorId)
  );

  let uiLabel = null;
  const updatedParameter: Parameter[] = sensor.parameters.map((parameter) => {
    if (parameter.parameterId !== parameterId) return parameter;
    const schedule = Array.isArray(parameter.schedule)
      ? parameter.schedule
      : [];

    const scheduleIndex = schedule.findIndex(
      (sce: Schedule) => sce.id == payload.schedule.id
    );

    const updatedSchedule =
      scheduleIndex > -1
        ? schedule.map((sce: Schedule, index: number) =>
            index === scheduleIndex ? payload.schedule : sce
          )
        : [...schedule, payload.schedule];

    uiLabel = parameter.uiLabel;

    return {
      ...parameter,
      schedule: calculateDuration(updatedSchedule),
    };
  });

  if (uiLabel)
    yield put(
      PolyhouseActions.updateScheduleLocally(
        source,
        {
          ...sensor,
          parameters: updatedParameter,
        },
        uiLabel
      )
    );
}

function* DELETE_SCHEDULE(action: SagaAction) {
  const { sensorId, parameterId, scheduleId } = action.payload;
  const { sensor, source }: { sensor: Sensor; source: string } = yield select(
    PolyhouseSelectors.SelectSensorById(sensorId)
  );

  yield call(
    runEffect,
    action,
    PolyhouseEffects.deleteSchedule,
    sensorId,
    parameterId,
    typeof scheduleId === "number" ? String(scheduleId) : scheduleId
  );

  let uiLabel = null;
  const updatedParameters = sensor.parameters.map((parameter) => {
    if (parameter.parameterId !== parameterId) return parameter;

    const schedule: Schedule[] | null = Array.isArray(parameter.schedule)
      ? parameter.schedule
      : [];

    const updatedSchedule = schedule.filter((sce) => sce.id != scheduleId);
    uiLabel = parameter.uiLabel;
    return {
      ...parameter,
      schedule: updatedSchedule,
    };
  });

  if (uiLabel)
    yield put(
      PolyhouseActions.updateScheduleLocally(
        source,
        {
          ...sensor,
          parameters: updatedParameters,
        },
        uiLabel
      )
    );
}

function* ADD_SCHEDULE(action: SagaAction) {
  const { sensorId, parameterId, payload } = action.payload;

  yield call(
    runEffect,
    action,
    PolyhouseEffects.addSchedule,
    sensorId,
    parameterId,
    payload
  );

  yield updateScheduleLocally(sensorId, parameterId, payload);
}

function* UPADTE_SCHEDULE(action: SagaAction) {
  const { sensorId, parameterId, payload } = action.payload;

  yield call(
    runEffect,
    action,
    PolyhouseEffects.updateSchedule,
    sensorId,
    parameterId,
    payload
  );

  yield updateScheduleLocally(sensorId, parameterId, payload);
}

function* UPDATE_NURSERY(action: SagaAction): Generator {
  const farmId: string = yield select(FarmSelectors.SelectSelectedFarmId);
  const result: Nursery | ErrorModel = yield call(
    runEffect,
    action,
    PolyhouseEffects.updateNursery,
    farmId,
    action.payload.polyhouseId,
    action.payload.nurseryId,
    action.payload.nursery
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  const selectedPolyhouse: Polyhouse = yield select(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );

  if (selectedPolyhouse) {
    const filteredNursery: Nursery[] = selectedPolyhouse.nurseries.filter(
      (nursery) => nursery.nurseryId !== action.payload.nurseryId
    );

    const updatedPolyhouse: Polyhouse = {
      ...selectedPolyhouse,
      nurseries: (result as Nursery).nurseryId
        ? [...filteredNursery, result as Nursery]
        : selectedPolyhouse.nurseries,
    };

    const polyhouses: normalizeData = yield select(
      PolyhouseSelectors.SelectPolyhouseList
    );

    let updatedPolyhouses = null;

    if (polyhouses) {
      updatedPolyhouses = {
        entities: {
          polyhouses: {
            ...polyhouses.entities.polyhouses,
            [action.payload.polyhouseId]: updatedPolyhouse,
          },
        },
        result: polyhouses.result,
      };
    }

    yield put(
      PolyhouseActions.updatePolyhouseLocally(
        updatedPolyhouse,
        updatedPolyhouses ? { ...updatedPolyhouses } : null
      )
    );

    yield updateFarmLocally(updatedPolyhouse);
  }

  const mappedIds = yield select((state) => state.breadcrumb.mappedIds || {});
  if ("name" in result && "nurseryId" in result) {
    yield put(
      BreadcrumbActions.setMappedIds({
        ...mappedIds,
        [String(result.nurseryId)]: result.name,
      })
    );

    yield put(BreadcrumbActions.requestBreadcrumbUrl(window.location.pathname));
  }
}

function* UPDATE_ZONE(action: SagaAction): Generator {
  const farmId: string = yield select(FarmSelectors.SelectSelectedFarmId);
  const result: Zone | ErrorModel = yield call(
    runEffect,
    action,
    PolyhouseEffects.updateZone,
    farmId,
    action.payload.polyhouseId,
    action.payload.zoneId,
    action.payload.zone
  );
  if (resultHasError(result as ErrorModel)) yield cancel();
  const selectedPolyhouse: Polyhouse = yield select(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );

  if (selectedPolyhouse) {
    const filteredZone: Zone[] = selectedPolyhouse.zones.filter(
      (zone) => zone.zoneId !== action.payload.zoneId
    );
    const updatedPolyhouse: Polyhouse = {
      ...selectedPolyhouse,
      zones: (result as Zone).zoneId
        ? [...filteredZone, result as Zone]
        : selectedPolyhouse.zones,
    };

    const polyhouses: normalizeData = yield select(
      PolyhouseSelectors.SelectPolyhouseList
    );

    let updatedPolyhouses = null;

    if (polyhouses) {
      updatedPolyhouses = {
        entities: {
          polyhouses: {
            ...polyhouses.entities.polyhouses,
            [action.payload.polyhouseId]: updatedPolyhouse,
          },
        },
        result: polyhouses.result,
      };
    }

    yield put(
      PolyhouseActions.updatePolyhouseLocally(
        updatedPolyhouse,
        updatedPolyhouses ? { ...updatedPolyhouses } : null
      )
    );

    yield updateFarmLocally(updatedPolyhouse);
    const mappedIds = yield select((state) => state.breadcrumb.mappedIds || {});
    if ("name" in result && "zoneId" in result) {
      yield put(
        BreadcrumbActions.setMappedIds({
          ...mappedIds,
          [String(result.zoneId)]: result.name,
        })
      );

      yield put(
        BreadcrumbActions.requestBreadcrumbUrl(window.location.pathname)
      );
    }
  }
}

function* UPDATE_SENSOR_DATA(action: SagaAction): Generator {
  const farmId: string = yield select(FarmSelectors.SelectSelectedFarmId);
  const selectedSensorData: { [k: string]: Sensor } = yield select(
    PolyhouseSelectors.SelectSensorData
  );
  const selectedComponentData: { [k: string]: Sensor } = yield select(
    PolyhouseSelectors.SelectComponentData
  );
  const allSensorTypes = yield select(PolyhouseSelectors.SelectAllSensorTypes);
  // const zoneSensorData: { [k: string]: Sensor } = yield select(
  //   PolyhouseSelectors.SelectSensorZoneData
  // );

  // const nurserySensorData: { [k: string]: Sensor } = yield select(
  //   PolyhouseSelectors.SelectSensorNurseryData
  // );

  const dosingSensors: Sensor[] = yield select(
    PolyhouseSelectors.SelectDosingSensors
  );
  const graph: { [k: string]: Graph } | null = yield select(
    PolyhouseSelectors.SelectGraph
  );

  if (action.payload.farm.id === farmId) {
    let sensors = [
      ...Object.values(selectedSensorData ?? {}),
      ...Object.values(selectedComponentData ?? {}),
      // ...Object.values(zoneSensorData ?? {}),
      // ...Object.values(nurserySensorData ?? {}),
    ].flat();

    if (dosingSensors && dosingSensors.length > 0) {
      sensors = [...sensors, ...dosingSensors];
    }

    if (allSensorTypes) {
      const allSensorArrays = Object.values(allSensorTypes).flatMap(
        (sensorGroup) =>
          Object.values(sensorGroup as { [key: string]: Sensor[] }).flat()
      );

      sensors = [...sensors, ...allSensorArrays];
    }

    const updatedGraphs: Graph[] = [];

    const updatedSensors = sensors.map((currentSensor) => {
      const updatedParameters = currentSensor.parameters.map((parameter) => {
        const matchingEvent = action.payload.events[0].payload.find(
          (sensor: { [k: string]: string | number }) =>
            sensor.sensorId === currentSensor.sensorId &&
            sensor.parameter === parameter.parameterId
        );

        if (matchingEvent) {
          if (
            graph &&
            graph?.[currentSensor.sensorId]?.parameterId ===
              parameter.parameterId
          ) {
            const date = new Date(action.payload.timestamp);
            const updatedGraph: Graph = {
              ...graph[currentSensor.sensorId],
              labels: [
                ...graph[currentSensor.sensorId].labels,
                `${String(date.getDate()).padStart(2, "0")}-${String(
                  date.getMonth() + 1
                ).padStart(2, "0")}-${date.getFullYear()} ${String(
                  date.getHours()
                ).padStart(2, "0")}:${String(date.getMinutes()).padStart(
                  2,
                  "0"
                )}:${String(date.getSeconds()).padStart(2, "0")}`,
              ],
              values: [
                ...graph[currentSensor.sensorId].values,
                matchingEvent.value,
              ],
            };

            updatedGraphs.push(updatedGraph);
          }

          return { ...parameter, currentValue: matchingEvent.value };
        }
        return parameter;
      });

      return { ...currentSensor, parameters: updatedParameters };
    });

    const uniqueSensors = Array.from(
      new Map(
        updatedSensors.map((sensor) => [sensor.sensorId, sensor])
      ).values()
    );
    for (const updatedGraph of updatedGraphs) {
      yield put(PolyhouseActions.setGraphDataLocally(updatedGraph));
    }

    const updatedSensor = uniqueSensors.filter(
      (sensor) => sensor.parameters[0].isGraph === true
    );
    const updatedComponents = uniqueSensors.filter(
      (sensor) => sensor.parameters[0].isGraph === false
    );

    yield put(
      createAction(
        PolyhouseActions.REQUEST_SENSOR_DATA_FOR_POLYHOUSE_FINISHED,
        updatedSensor
      )
    );
    yield put(
      createAction(
        PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_POLYHOUSE_FINISHED,
        updatedComponents
      )
    );
  }
}

function* DELETE_POLYHOUSE(action: SagaAction) {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.deletePolyhouse,
    action.payload
  );

  const farmId: string = yield select(FarmSelectors.SelectSelectedFarmId);
  const farms: normalizeData = yield select(FarmSelectors.SelectFarmList);
  const updatedFarms = {
    entities: {
      farms: {
        ...farms.entities.farms,
        [farmId]: {
          ...farms.entities.farms[farmId],
          polyhouses: farms.entities.farms[farmId].polyhouses.filter(
            (polyhouse: Polyhouse) => {
              polyhouse.polyhouseId !== action.payload;
            }
          ),
        },
      },
    },
    result: farms.result,
  };
  yield put(FarmActions.updateFarmLocally(null, updatedFarms));
}

function* ADD_ZONE(action: SagaAction) {
  const selectedPolyhouse: Polyhouse = yield select(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const result: Zone | errorDetail = yield call(
    runEffect,
    action,
    PolyhouseEffects.addZone,
    selectedPolyhouse.polyhouseId,
    action.payload
  );

  if ((result as Zone).zoneId) {
    const updatedPolyhouse: Polyhouse = {
      ...selectedPolyhouse,
      zones: [...selectedPolyhouse.zones, result as Zone],
    };

    const polyhouses: normalizeData = yield select(
      PolyhouseSelectors.SelectPolyhouseList
    );

    let updatedPolyhouses = null;

    if (polyhouses) {
      updatedPolyhouses = {
        entities: {
          polyhouses: {
            ...polyhouses.entities.polyhouses,
            [selectedPolyhouse.polyhouseId]: updatedPolyhouse,
          },
        },
        result: polyhouses.result,
      };
    }

    yield put(
      PolyhouseActions.updatePolyhouseLocally(
        updatedPolyhouse,
        updatedPolyhouses ? { ...updatedPolyhouses } : null
      )
    );

    yield updateFarmLocally(updatedPolyhouse);
  }
}

function* DELETE_ZONE(action: SagaAction) {
  const selectedPolyhouse: Polyhouse = yield select(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const result: Zone | errorDetail = yield call(
    runEffect,
    action,
    PolyhouseEffects.deleteZone,
    selectedPolyhouse.polyhouseId,
    action.payload
  );

  if (!(result as Zone).zoneId) {
    const filteredZone: Zone[] = selectedPolyhouse.zones.filter(
      (zone) => zone.zoneId !== action.payload
    );
    const updatedPolyhouse: Polyhouse = {
      ...selectedPolyhouse,
      zones: [...filteredZone],
    };

    const polyhouses: normalizeData = yield select(
      PolyhouseSelectors.SelectPolyhouseList
    );

    let updatedPolyhouses = null;

    if (polyhouses) {
      updatedPolyhouses = {
        entities: {
          polyhouses: {
            ...polyhouses.entities.polyhouses,
            [selectedPolyhouse.polyhouseId]: updatedPolyhouse,
          },
        },
        result: polyhouses.result,
      };
    }

    yield put(
      PolyhouseActions.updatePolyhouseLocally(
        updatedPolyhouse,
        updatedPolyhouses ? { ...updatedPolyhouses } : null
      )
    );

    yield updateFarmLocally(updatedPolyhouse);
  }
}

function* ADD_NURSERY(action: SagaAction) {
  const selectedPolyhouse: Polyhouse = yield select(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const result: Nursery | errorDetail = yield call(
    runEffect,
    action,
    PolyhouseEffects.addNursery,
    selectedPolyhouse.polyhouseId,
    action.payload
  );

  if ((result as Nursery).nurseryId) {
    const updatedPolyhouse: Polyhouse = {
      ...selectedPolyhouse,
      nurseries: [...selectedPolyhouse.nurseries, result as Nursery],
    };

    const polyhouses: normalizeData = yield select(
      PolyhouseSelectors.SelectPolyhouseList
    );

    let updatedPolyhouses = null;

    if (polyhouses) {
      updatedPolyhouses = {
        entities: {
          polyhouses: {
            ...polyhouses.entities.polyhouses,
            [selectedPolyhouse.polyhouseId]: updatedPolyhouse,
          },
        },
        result: polyhouses.result,
      };
    }

    yield put(
      PolyhouseActions.updatePolyhouseLocally(
        updatedPolyhouse,
        updatedPolyhouses ? { ...updatedPolyhouses } : null
      )
    );
    yield updateFarmLocally(updatedPolyhouse);
  }
}

function* DELETE_NURSERY(action: SagaAction) {
  const selectedPolyhouse: Polyhouse = yield select(
    PolyhouseSelectors.SelectSelectedPolyhouse
  );
  const result: Nursery | errorDetail = yield call(
    runEffect,
    action,
    PolyhouseEffects.deleteNursery,
    selectedPolyhouse.polyhouseId,
    action.payload
  );

  if (!(result as Nursery).nurseryId) {
    const filteredNursery: Nursery[] = selectedPolyhouse.nurseries.filter(
      (nursery) => nursery.nurseryId !== action.payload
    );
    const updatedPolyhouse: Polyhouse = {
      ...selectedPolyhouse,
      nurseries: [...filteredNursery],
    };

    const polyhouses: normalizeData = yield select(
      PolyhouseSelectors.SelectPolyhouseList
    );

    let updatedPolyhouses = null;

    if (polyhouses) {
      updatedPolyhouses = {
        entities: {
          polyhouses: {
            ...polyhouses.entities.polyhouses,
            [selectedPolyhouse.polyhouseId]: updatedPolyhouse,
          },
        },
        result: polyhouses.result,
      };
    }

    yield put(
      PolyhouseActions.updatePolyhouseLocally(
        updatedPolyhouse,
        updatedPolyhouses ? { ...updatedPolyhouses } : null
      )
    );

    yield updateFarmLocally(updatedPolyhouse);
  }
}

function* ADD_SENSOR_DATA(action: SagaAction) {
  let polyhouseSensors: { [k: string]: Sensor[] } = yield select(
    PolyhouseSelectors.SelectSensorData
  );

  let zoneSensors: { [k: string]: Sensor[] } = yield select(
    PolyhouseSelectors.SelectSensorZoneData
  );

  let nurserySensors: { [k: string]: Sensor[] } = yield select(
    PolyhouseSelectors.SelectSensorNurseryData
  );

  const result: SensorModel = yield call(
    runEffect,
    action,
    PolyhouseEffects.addSensorData,
    action.payload.data,
    action.payload.deviceId,
    action.payload.sensorId
  );

  if (result.sensorId) {
    if (action.payload.data.polyhouse.nurseryId) {
      const updatedSensors = nurserySensors[action.payload.uiLabel].map(
        (sensor) => {
          if (sensor.sensorId === action.payload.sensorId) {
            return {
              ...result,
            };
          }
          return {
            ...sensor,
          };
        }
      );
      nurserySensors = {
        ...nurserySensors,
        [action.payload.uiLabel]: updatedSensors,
      };

      yield put(PolyhouseActions.updateNurserySensorLocally(nurserySensors));
    } else if (action.payload.data.polyhouse.zoneId) {
      const updatedSensors = zoneSensors[action.payload.uiLabel].map(
        (sensor) => {
          if (sensor.sensorId === action.payload.sensorId) {
            return {
              ...result,
            };
          }
          return {
            ...sensor,
          };
        }
      );
      zoneSensors = {
        ...zoneSensors,
        [action.payload.uiLabel]: updatedSensors,
      };

      yield put(PolyhouseActions.updateZoneSensorLocally(zoneSensors));
    } else {
      const updatedSensors = polyhouseSensors[action.payload.uiLabel].map(
        (sensor) => {
          if (sensor.sensorId === action.payload.sensorId) {
            return {
              ...result,
            };
          }
          return {
            ...sensor,
          };
        }
      );
      polyhouseSensors = {
        ...polyhouseSensors,
        [action.payload.uiLabel]: updatedSensors,
      };

      yield put(PolyhouseActions.updateSensorLocally(polyhouseSensors));
    }
  }
}

function* ADD_LIFECYCLE(action: SagaAction) {
  const result: Lifecycle | errorModel = yield call(
    runEffect,
    action,
    PolyhouseEffects.addLifeCycle,
    action.payload
  );

  if (resultHasError(result as errorModel)) yield cancel();

  yield put(
    PolyhouseActions.requestLifeCycleForPolyhouse(action.payload.polyhouseId)
  );

  successToast(
    getTranslation("polyhouse.polyhouseDetails.lifecycle.createdSuccessfully")
  );
  router.navigate(-1);
}

function* UPDATE_LIFECYCLE_LOCALLY(
  workflowInstancesId: string,
  lifeCycle: Lifecycle
): Generator {
  const SelectLifeCycles: any = yield select(
    PolyhouseSelectors.SelectLifeCycles
  );

  const updatedLifeCycleList = [...SelectLifeCycles];

  const updateLifeCycleIndex = updatedLifeCycleList.findIndex(
    (lifeCycle: Lifecycle) =>
      lifeCycle.workflowInstanceId === workflowInstancesId
  );

  updatedLifeCycleList[updateLifeCycleIndex] = lifeCycle;

  yield put(PolyhouseActions.updateLifeCycleLocally(updatedLifeCycleList));

  const mappedIds = yield select((state) => state.breadcrumb.mappedIds || {});

  if ("name" in lifeCycle && "workflowInstanceId" in lifeCycle) {
    yield put(
      BreadcrumbActions.setMappedIds({
        ...mappedIds,
        [String(lifeCycle.workflowInstanceId)]: lifeCycle.name,
      })
    );

    yield put(BreadcrumbActions.requestBreadcrumbUrl(window.location.pathname));
  }
}

function* UPDATE_LIFECYCLE(action: SagaAction): Generator {
  const { payload, workflowInstancesId, isRedirect, polyhouseId } =
    action.payload;
  const response = yield call(
    runEffect,
    action,
    PolyhouseEffects.updateLifeCycle,
    payload,
    workflowInstancesId,
    polyhouseId
  );

  if (resultHasError(response as ErrorModel)) yield cancel();

  yield call(
    UPDATE_LIFECYCLE_LOCALLY,
    workflowInstancesId,
    response as Lifecycle
  );

  if (isRedirect) {
    successToast(
      getTranslation("polyhouse.polyhouseDetails.lifecycle.updatedSuccessfully")
    );
    router.navigate(-1);
  }
}

function* START_LIFECYCLE(action: SagaAction): Generator {
  const { payload, workflowInstancesId, polyhouseId } = action.payload;

  const response = yield call(
    runEffect,
    action,
    PolyhouseEffects.startLifeCycle,
    payload,
    workflowInstancesId,
    polyhouseId
  );

  if (resultHasError(response as ErrorModel)) yield cancel();

  yield call(
    UPDATE_LIFECYCLE_LOCALLY,
    workflowInstancesId,
    response as Lifecycle
  );

  successToast(
    getTranslation("polyhouse.polyhouseDetails.lifecycle.startedSuccessfully")
  );

  const farmId: string = yield select(FarmSelectors.SelectSelectedFarmId);
  const selectedFarm: Farm = yield select((state) =>
    FarmSelectors.SelectFarmByFarmId(state, farmId || "")
  );

  const isFarmTypeOpen = selectedFarm && selectedFarm?.farmType === "OPEN";

  const link = isFarmTypeOpen
    ? routePaths.plotStartLifeCycle
        .replace(":polyhouseId", polyhouseId)
        .replace(":lifeCycleId", workflowInstancesId)
    : routePaths.startLifeCycle
        .replace(":polyhouseId", polyhouseId)
        .replace(":lifeCycleId", workflowInstancesId);

  router.navigate(link, { replace: true });
}

function* LIFECYCLE_COMPLETED(action: SagaAction): Generator {
  const { workflowInstancesId, polyhouseId, handleModalClose } = action.payload;

  const response = yield call(
    runEffect,
    action,
    PolyhouseEffects.lifeCycleCompleted,
    workflowInstancesId,
    polyhouseId
  );

  if (resultHasError(response as ErrorModel)) yield cancel();

  yield call(
    UPDATE_LIFECYCLE_LOCALLY,
    workflowInstancesId,
    response as Lifecycle
  );

  handleModalClose();
  successToast(
    getTranslation("polyhouse.polyhouseDetails.lifecycle.completedSuccessfully")
  );
}

function* MOVE_CROPS_IN_LIFECYCLE(action: SagaAction): Generator {
  const {
    workflowInstancesId,
    polyhouseId,
    handleModalClose,
    stepId,
    payload,
  } = action.payload;

  const response = yield call(
    runEffect,
    action,
    PolyhouseEffects.moveCropsStepInLifeCycle,
    payload,
    workflowInstancesId,
    polyhouseId,
    stepId
  );

  if (resultHasError(response as ErrorModel)) yield cancel();

  yield call(
    UPDATE_LIFECYCLE_LOCALLY,
    workflowInstancesId,
    response as Lifecycle
  );

  handleModalClose();
  successToast(
    getTranslation("polyhouse.polyhouseDetails.lifecycle.movedSuccessfully")
  );
}

function* HARVEST_CROPS_IN_LIFECYCLE(action: SagaAction): Generator {
  const {
    workflowInstancesId,
    polyhouseId,
    handleModalClose,
    stepId,
    payload,
  } = action.payload;

  const response = yield call(
    runEffect,
    action,
    PolyhouseEffects.harvestCropsStepInLifeCycle,
    payload,
    workflowInstancesId,
    polyhouseId,
    stepId
  );

  if (resultHasError(response as ErrorModel)) yield cancel();

  yield call(
    UPDATE_LIFECYCLE_LOCALLY,
    workflowInstancesId,
    response as Lifecycle
  );

  handleModalClose();
  successToast(
    getTranslation("polyhouse.polyhouseDetails.lifecycle.harvestedSuccessfully")
  );
}

function* DELETE_LIFECYCLE(action: SagaAction): Generator {
  const { workflowInstancesId } = action.payload;

  const response = yield call(
    runEffect,
    action,
    PolyhouseEffects.deleteLifeCycle,
    workflowInstancesId
  );

  if (resultHasError(response as ErrorModel)) yield cancel();

  successToast(
    getTranslation("polyhouse.polyhouseDetails.lifecycle.deletedSuccessfully")
  );
  router.navigate(-1);
}

function* REQUEST_UPDATE_COMPONENT_VALUE(action: SagaAction): Generator {
  yield call(
    runEffect,
    action,
    PolyhouseEffects.updateComponentValue,
    action.payload
  );
}

function* ADD_SENSOR(action: SagaAction) {
  const currentFarmId: string = yield select(
    FarmSelectors.SelectSelectedFarmId
  );
  const cuurentFarm: Farm = yield select(
    FarmSelectors.SelectFarmByFarmId,
    currentFarmId
  );
  action.payload.deviceId = cuurentFarm.device?.deviceId;
  action.payload.version = DEFAULT_DEVICE_VERSION;
  action.payload.iotDeviceVersion = DEFAULT_DEVICE_VERSION;
  action.payload.provider = DEFAULT_PROVIDER;
  const response: Sensor | ErrorModel = yield call(
    runEffect,
    action,
    PolyhouseEffects.addSensor,
    action.payload
  );

  if (resultHasError(response as ErrorModel)) yield cancel();
  const parameters = action.payload.parameters;
  const sensors: Sensor[] = yield select(PolyhouseSelectors.SelectSensors);
  const components: Sensor[] = yield select(
    PolyhouseSelectors.SelectComponents
  );
  const updatedSensors: Sensor[] = [...sensors];
  const updatedComponents: Sensor[] = [...components];
  let isPushedToSensor: Boolean = false;
  let isPushedToComponent: Boolean = false;
  for (const parameter of parameters) {
    if (isPushedToSensor && isPushedToComponent) break;
    else if (parameter.isGraph && !isPushedToSensor) {
      updatedSensors.unshift(response as Sensor);
      isPushedToSensor = true;
    } else if (!parameter.isGraph && !isPushedToComponent) {
      updatedComponents.unshift(response as Sensor);
      isPushedToComponent = true;
    }
  }

  const sensorArea = action.meta.sensorArea;
  switch (sensorArea) {
    case "polyhouse":
      yield put(
        createAction(
          PolyhouseActions.REQUEST_SENSOR_DATA_FOR_POLYHOUSE_FINISHED,
          updatedSensors
        )
      );
      yield put(
        createAction(
          PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_POLYHOUSE_FINISHED,
          updatedComponents
        )
      );
      break;
    case "nursery":
      yield put(
        createAction(
          PolyhouseActions.REQUEST_SENSOR_DATA_FOR_NURSERY_FINISHED,
          updatedSensors
        )
      );
      yield put(
        createAction(
          PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_NURSERY_FINISHED,
          updatedComponents
        )
      );
      break;
    case "zone":
      yield put(
        createAction(
          PolyhouseActions.REQUEST_SENSOR_DATA_FOR_ZONE_FINISHED,
          updatedSensors
        )
      );
      yield put(
        createAction(
          PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_ZONE_FINISHED,
          updatedComponents
        )
      );
      break;
  }
  successToast(getTranslation("polyhouse.addSensor.succesMessage"));
}

function* DELETE_SENSOR(action: SagaAction) {
  const response: ErrorModel = yield call(
    runEffect,
    action,
    PolyhouseEffects.deleteSensor,
    action.payload
  );

  const sensors: Sensor[] = yield select(PolyhouseSelectors.SelectSensors);
  const components: Sensor[] = yield select(
    PolyhouseSelectors.SelectComponents
  );
  const updatedSensors = sensors.filter(
    (sensor) => sensor.sensorId !== action.payload
  );
  const updatedComponents = components.filter(
    (component) => component.sensorId !== action.payload
  );
  yield put(PolyhouseActions.setSensors(updatedSensors));
  yield put(PolyhouseActions.setComponents(updatedComponents));
  const sensorArea = action.meta.sensorArea;
  switch (sensorArea) {
    case "polyhouse":
      yield put(
        createAction(
          PolyhouseActions.REQUEST_SENSOR_DATA_FOR_POLYHOUSE_FINISHED,
          updatedSensors
        )
      );
      yield put(
        createAction(
          PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_POLYHOUSE_FINISHED,
          updatedComponents
        )
      );
      break;
    case "nursery":
      yield put(
        createAction(
          PolyhouseActions.REQUEST_SENSOR_DATA_FOR_NURSERY_FINISHED,
          updatedSensors
        )
      );
      yield put(
        createAction(
          PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_NURSERY_FINISHED,
          updatedComponents
        )
      );
      break;
    case "zone":
      yield put(
        createAction(
          PolyhouseActions.REQUEST_SENSOR_DATA_FOR_ZONE_FINISHED,
          updatedSensors
        )
      );
      yield put(
        createAction(
          PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_ZONE_FINISHED,
          updatedComponents
        )
      );
      break;
  }

  if (resultHasError(response as ErrorModel)) yield cancel();

  successToast(getTranslation("polyhouse.addSensor.deleteMessage"));
}

function* UPDATE_CONTROL_VALUE(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    PolyhouseEffects.updateControlValue,
    action.payload.data,
    action.payload.controlId
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
  const queueItem = result.queueItems.find(
    (queueItem: any) =>
      queueItem.metadata.control.controlId === action.payload.controlId
  );

  if (queueItem) {
    action?.payload?.updateLocally({
      ...queueItem.metadata.control,
      active: !action.payload.data.control.active,
    });

    yield put(DeviceActions.updateQueueItems(queueItem));
  }
}

function* ADD_PLANT_PHYSIOLOGY(action: SagaAction): Generator {
  const { payload, polyhouseId, workflowId, workflowStepId } = action.payload;
  yield put(PolyhouseActions.setWorkflowInstanceId(workflowStepId));

  const result = yield call(
    runEffect,
    action,
    PolyhouseEffects.addPlantPhysiology,
    payload,
    polyhouseId,
    workflowId,
    workflowStepId
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
  if (action?.payload?.handleModalClose) {
    action.payload.handleModalClose();
  }
}

function* UPDATE_PLANT_PHYSIOLOGY(action: SagaAction): Generator {
  const { payload, polyhouseId, workflowId, workflowStepId, plantId } =
    action.payload;

  yield put(PolyhouseActions.setWorkflowInstanceId(workflowStepId));
  const result = yield call(
    runEffect,
    action,
    PolyhouseEffects.updatePlantPhysiology,
    payload,
    polyhouseId,
    workflowId,
    workflowStepId,
    plantId
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
}

function* DELETE_PLANT_PHYSIOLOGY(action: SagaAction): Generator {
  const { polyhouseId, workflowId, workflowStepId, plantId } = action.payload;

  yield put(PolyhouseActions.setWorkflowInstanceId(workflowStepId));
  const result = yield call(
    runEffect,
    action,
    PolyhouseEffects.deletePlantPhysiology,
    polyhouseId,
    workflowId,
    workflowStepId,
    plantId
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
  yield put(
    createAction(PolyhouseActions.UPDATE_PLANT_PHYSIOLOGY_LOCALLY, {
      workflowId,
      workflowStepId,
      plantId,
    })
  );
}

export default function* rootSaga() {
  yield all([
    takeEvery(PolyhouseActions.REQUEST_POLYHOUSES, REQUEST_POLYHOUSES),
    takeEvery(PolyhouseActions.REQUEST_POLYHOUSE, REQUEST_POLYHOUSE),
    takeEvery(PolyhouseActions.REQUEST_ZONE, REQUEST_ZONE),
    takeEvery(PolyhouseActions.REQUEST_NURSERY, REQUEST_NURSERY),
    takeEvery(
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_POLYHOUSE,
      REQUEST_SENSOR_DATA_FOR_POLYHOUSE
    ),
    takeEvery(
      PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_POLYHOUSE,
      REQUEST_COMPONENT_DATA_FOR_POLYHOUSE
    ),
    takeEvery(
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_NURSERY,
      REQUEST_SENSOR_DATA_FOR_NURSERY
    ),
    takeEvery(
      PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_NURSERY,
      REQUEST_COMPONENT_DATA_FOR_NURSERY
    ),
    takeEvery(
      PolyhouseActions.REQUEST_SENSOR_DATA_FOR_ZONE,
      REQUEST_SENSOR_DATA_FOR_ZONE
    ),
    takeEvery(
      PolyhouseActions.REQUEST_COMPONENT_DATA_FOR_ZONE,
      REQUEST_COMPONENT_DATA_FOR_ZONE
    ),
    takeEvery(PolyhouseActions.REQUEST_BATCH_COUNT, REQUEST_BATCH_COUNT),
    takeEvery(PolyhouseActions.REQUEST_GRAPH_DATA, REQUEST_GRAPH_DATA),
    takeEvery(
      PolyhouseActions.REQUEST_LIFE_CYCLE_FOR_POLYHOUSE,
      REQUEST_LIFE_CYCLE_FOR_POLYHOUSE
    ),
    takeEvery(PolyhouseActions.UPDATE_POLYHOUSES, UPDATE_POLYHOUSES),
    takeEvery(PolyhouseActions.UPDATE_NURSERY, UPDATE_NURSERY),
    takeEvery(PolyhouseActions.UPDATE_ZONE, UPDATE_ZONE),
    takeEvery(PolyhouseActions.UPDATE_SENSOR_DATA, UPDATE_SENSOR_DATA),
    takeEvery(PolyhouseActions.DELETE_POLYHOUSE, DELETE_POLYHOUSE),
    takeEvery(PolyhouseActions.ADD_ZONE, ADD_ZONE),
    takeEvery(PolyhouseActions.DELETE_ZONE, DELETE_ZONE),
    takeEvery(PolyhouseActions.ADD_NURSERY, ADD_NURSERY),
    takeEvery(PolyhouseActions.DELETE_NURSERY, DELETE_NURSERY),
    takeEvery(PolyhouseActions.ADD_SENSOR, ADD_SENSOR),
    takeEvery(PolyhouseActions.DELETE_SENSOR, DELETE_SENSOR),
    takeEvery(PolyhouseActions.ADD_SENSOR_DATA, ADD_SENSOR_DATA),
    takeEvery(PolyhouseActions.ADD_LIFECYCLE, ADD_LIFECYCLE),
    takeEvery(PolyhouseActions.UPDATE_LIFECYCLE, UPDATE_LIFECYCLE),
    takeEvery(PolyhouseActions.START_LIFECYCLE, START_LIFECYCLE),
    takeEvery(PolyhouseActions.LIFECYCLE_COMPLETED, LIFECYCLE_COMPLETED),
    takeEvery(
      PolyhouseActions.MOVE_CROPS_IN_LIFECYCLE,
      MOVE_CROPS_IN_LIFECYCLE
    ),
    takeEvery(
      PolyhouseActions.HARVEST_CROPS_IN_LIFECYCLE,
      HARVEST_CROPS_IN_LIFECYCLE
    ),
    takeEvery(PolyhouseActions.DELETE_LIFECYCLE, DELETE_LIFECYCLE),
    takeEvery(PolyhouseActions.UPADTE_SCHEDULE, UPADTE_SCHEDULE),
    takeEvery(PolyhouseActions.ADD_SCHEDULE, ADD_SCHEDULE),
    takeEvery(PolyhouseActions.DELETE_SCHEDULE, DELETE_SCHEDULE),
    takeEvery(PolyhouseActions.UPADTE_SCHEDULE, UPADTE_SCHEDULE),
    takeEvery(PolyhouseActions.ADD_SCHEDULE, ADD_SCHEDULE),
    takeEvery(PolyhouseActions.DELETE_SCHEDULE, DELETE_SCHEDULE),
    takeEvery(PolyhouseActions.DELETE_LIFECYCLE, DELETE_LIFECYCLE),
    takeEvery(PolyhouseActions.REQUEST_FARM_LIFECYCLE, REQUEST_FARM_LIFECYCLE),
    takeEvery(
      PolyhouseActions.REQUEST_UPDATE_COMPONENT_VALUE,
      REQUEST_UPDATE_COMPONENT_VALUE
    ),
    takeEvery(PolyhouseActions.UPDATE_CONTROL_VALUE, UPDATE_CONTROL_VALUE),
    takeEvery(PolyhouseActions.ADD_PLANT_PHYSIOLOGY, ADD_PLANT_PHYSIOLOGY),
    takeEvery(
      PolyhouseActions.UPDATE_PLANT_PHYSIOLOGY,
      UPDATE_PLANT_PHYSIOLOGY
    ),
    takeEvery(
      PolyhouseActions.DELETE_PLANT_PHYSIOLOGY,
      DELETE_PLANT_PHYSIOLOGY
    ),
  ]);
}
