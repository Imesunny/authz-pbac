import { LOCAL_STORAGE_KEYS } from "@/config/consts";
import URLParamsConstant from "@/config/URLParamsConstant";
import { SagaAction } from "@/types/redux";
import { runEffect } from "@/utilities/actionUtility";
import {
  getCurrentPreferenceValueFromStorage,
  getPreferenceValueFromStorage,
  setCurrentPreferenceValueInStorage,
  setPreferenceValueInStorage,
} from "@/utilities/localStorage";
import { all, call, cancel, put, takeEvery } from "redux-saga/effects";
import FarmActions from "../farm/action";
import SessionActions from "../session/actions";
import OrganizationActions from "./actions";
import OrganizationEffects from "./effects";

function* REQUEST_ORGANIZATION(action: SagaAction): Generator {
  yield call(runEffect, action, OrganizationEffects.requestOrganization);
}

function* SELECT_ORGANIZATION(action: SagaAction): Generator {
  // for future refrences
  // const urlParameter = {
  //   [URLParamsConstant.FARM_ID]: action.payload,
  // }
  // setURLParameters(urlParameter)

  const existOrganisationDetails = yield getPreferenceValueFromStorage(
    action.payload.organizationId
  );

  if (!action.payload.isFromRefresh) {
    yield call(
      setCurrentPreferenceValueInStorage,
      LOCAL_STORAGE_KEYS.farm,
      null
    );
    yield put(OrganizationActions.resetReduxState());
  }

  if (existOrganisationDetails) {
    yield call(
      setCurrentPreferenceValueInStorage,
      LOCAL_STORAGE_KEYS.organization,
      existOrganisationDetails[LOCAL_STORAGE_KEYS.organization]
    );
    yield call(
      setCurrentPreferenceValueInStorage,
      LOCAL_STORAGE_KEYS.farm,
      existOrganisationDetails[LOCAL_STORAGE_KEYS.farm]
    );
    yield put(
      FarmActions.setSelectedFarm(
        existOrganisationDetails[LOCAL_STORAGE_KEYS.farm]
      )
    );
  } else {
    yield call(
      setCurrentPreferenceValueInStorage,
      LOCAL_STORAGE_KEYS.organization,
      action.payload.organizationId
    );
  }

  yield call(
    setPreferenceValueInStorage,
    LOCAL_STORAGE_KEYS.organization,
    action.payload.organizationId
  );

  yield put(
    SessionActions.getIsRelianceAccount(
      ["or0ced1f25", "orf8656640"].includes(action.payload.organizationId)
    )
  );
  yield put(OrganizationActions.resetReduxState());
}

function* GET_ORGANIZATION_FROM_STORAGE(): Generator {
  const searchParams = new URLSearchParams(window.location.search);
  const organization = searchParams.get(URLParamsConstant.ORGANIZATION_ID);

  if (organization) {
    yield put(OrganizationActions.selectOrganization(organization, true));
    yield cancel();
  }

  const organizationPreference: any =
    yield getCurrentPreferenceValueFromStorage(LOCAL_STORAGE_KEYS.organization);

  yield put(
    OrganizationActions.selectOrganization(
      typeof organizationPreference === "string" ? organizationPreference : "",
      true
    )
  );
}

export default function* rootSaga(): Generator {
  yield all([
    takeEvery(OrganizationActions.REQUEST_ORGANIZATION, REQUEST_ORGANIZATION),
    takeEvery(OrganizationActions.SELECT_ORGANIZATION, SELECT_ORGANIZATION),
    takeEvery(
      OrganizationActions.GET_ORGANIZATION_FROM_STORAGE,
      GET_ORGANIZATION_FROM_STORAGE
    ),
  ]);
}
