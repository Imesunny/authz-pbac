import { all, put, select, takeEvery } from "redux-saga/effects";
import { SagaAction } from "@/types/redux";
import BreadcrumbActions from "./action";
import FarmSelectors from "../farm/farmSelectors";
import PolyhouseSelectors from "../polyhouse/polyhouseSelectors";
import { Nursery, Zone } from "@/pages/farm/types";
import DeviceSelectors from "../device/deviceSelectors";
import { Device } from "@/pages/devices/types";
import WorkflowSelectors from "../workflow/selectors";

function* getEntityNameFromId(id: string, prevSegment?: string): Generator {
  const mappedIds = yield select((state) => state.breadcrumb.mappedIds || {});
  if (mappedIds[id]) {
    return mappedIds[id];
  }

  let name = id;
  let retryCount = 0;
  const maxRetries = 50;

  while (retryCount < maxRetries) {
    if (id.startsWith("fm")) {
      const farm = yield select((state) =>
        FarmSelectors.SelectFarmByFarmId(state, id)
      );
      if (farm) {
        name = farm.name;
        retryCount = 0;
        break;
      }
    } else if (id.startsWith("pl")) {
      const plot = yield select((state) =>
        PolyhouseSelectors.SelectPolyhouseByPolyhouseId(state, id)
      );
      const selectedPolyhouse = yield select(
        PolyhouseSelectors.SelectSelectedPolyhouse
      );

      if (selectedPolyhouse && selectedPolyhouse.polyhouseId === id) {
        name = selectedPolyhouse.name;
        retryCount = 0;
        break;
      }

      if (plot && plot?.polyhouseId === id) {
        name = plot.name;
        retryCount = 0;
        break;
      }
    } else if (id.startsWith("zn")) {
      const selectedPolyhouse = yield select(
        PolyhouseSelectors.SelectSelectedPolyhouse
      );
      const zone = selectedPolyhouse?.zones?.find(
        (zone: Zone) => zone.zoneId === id
      );
      if (zone) {
        name = zone.name;
        retryCount = 0;
        break;
      }
    } else if (id.startsWith("nu")) {
      const selectedPolyhouse = yield select(
        PolyhouseSelectors.SelectSelectedPolyhouse
      );
      const selectedNursery = selectedPolyhouse?.nurseries?.find(
        (nursery: Nursery) => nursery.nurseryId === id
      );
      if (selectedNursery) {
        name = selectedNursery.name;
        retryCount = 0;
        break;
      }
    } else if (prevSegment?.toLowerCase() === "devices") {
      const devices = yield select(DeviceSelectors.SelectDevices);
      const device = devices?.find((device: Device) => device.id === id);
      if (device) {
        name = device.deviceName;
        retryCount = 0;
        break;
      }
    } else if (prevSegment?.toLowerCase() === "life_cycles") {
      const lifeCycles = yield select(PolyhouseSelectors.SelectLifeCycles);
      const lifeCycle = lifeCycles?.find(
        (lifeCycle: any) => lifeCycle.workflowInstanceId === id
      );
      if (lifeCycle) {
        name = lifeCycle.name;
        retryCount = 0;
        break;
      }
    } else if (prevSegment?.toLowerCase() === "templates") {
      const workflow = yield select((state) =>
        WorkflowSelectors.SelectWorkflowByWorkflowId(state, id)
      );

      if (workflow) {
        name = workflow.name;
        retryCount = 0;
        break;
      }
    } else {
      retryCount = 0;
      break;
    }

    yield new Promise((resolve) => setTimeout(resolve, 25));
    retryCount++;
  }

  yield put(
    BreadcrumbActions.setMappedIds({
      ...mappedIds,
      [id]: name,
    })
  );

  return name || id;
}

function* REQUEST_NAVIGATION_URL(action: SagaAction): Generator {
  const url = action.payload.url;
  const pathSegments = url.split("/").filter(Boolean);

  const namedSegments = [];

  for (let i = 0; i < pathSegments.length; i++) {
    const segment = pathSegments[i];
    const prevSegment = i > 0 ? pathSegments[i - 1] : undefined;

    if (
      !segment.startsWith("fm") &&
      !segment.startsWith("pl") &&
      !segment.startsWith("zn") &&
      !segment.startsWith("nu") &&
      prevSegment?.toLowerCase() !== "devices" &&
      prevSegment?.toLowerCase() !== "life_cycles" &&
      prevSegment?.toLowerCase() !== "templates"
    ) {
      namedSegments.push(segment);
    } else {
      const resolvedName = yield getEntityNameFromId(segment, prevSegment);

      namedSegments.push(resolvedName);
    }
  }

  const processedUrl = "/" + namedSegments.join("/");

  yield put(BreadcrumbActions.setBreadcrumbUrl(processedUrl));
  if (action.payload?.callAfterRequestSuccess)
    action.payload.callAfterRequestSuccess();
}

export default function* rootSaga() {
  yield all([
    takeEvery(BreadcrumbActions.REQUEST_NAVIGATION_URL, REQUEST_NAVIGATION_URL),
  ]);
}
