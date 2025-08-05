import { all, call, cancel, put, select, takeEvery } from "redux-saga/effects";
import PreferenceActions from "./actions";
import { createAction, runEffect } from "@/utilities/actionUtility";
import { SagaAction } from "@/types/redux";
import { successToast } from "@/utilities/toast";
import { getTranslation } from "@/translation/i18n";
import { resultHasError } from "@/utilities/onError";
import ErrorModel from "@/models/error/errorModel";
import PreferenceEffects from "./effects";
import PreferenceSelectors from "./preferencesSelector";
import { UnitPreference } from "@/pages/profile/unitPreferences/types";
// import PreferenceSelectors from "./selectors";

function* REQUEST_UNIT_PREFERENCES(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    PreferenceEffects.getUnitPreferences,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
}

function* REQUEST_DEFAULT_UNIT_PREFERENCES(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    PreferenceEffects.getDefaultUnitPreferences,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
}

function* UPDATE_UNIT_PREFERENCE(action: SagaAction): Generator {
  const { parameterId, preference } = action.payload;
  const result = yield call(
    runEffect,
    action,
    PreferenceEffects.updateUnitPreference,
    parameterId,
    preference
  );

  if (resultHasError(result as ErrorModel)) yield cancel();

  if (result) {
    successToast(getTranslation("preferences.updateSuccess"));
  }
}

function* CREATE_UNIT_PREFERENCE(action: SagaAction): Generator {
  const result = yield call(
    runEffect,
    action,
    PreferenceEffects.createUnitPreference,
    action.payload
  );

  if (resultHasError(result as ErrorModel)) yield cancel();
}

function* DELETE_UNIT_PREFERENCE(action: SagaAction): Generator {
  yield call(
    runEffect,
    action,
    PreferenceEffects.deleteUnitPreference,
    action.payload
  );

  const preferences = yield select(PreferenceSelectors.SelectUnitPreferences);
  const updatedPreferences = preferences.filter(
    (pref: UnitPreference) => pref.id !== action.payload
  );

  yield put(
    createAction(
      PreferenceActions.REQUEST_UNIT_PREFERENCES_FINISHED,
      updatedPreferences
    )
  );
}

export default function* rootSaga() {
  yield all([
    takeEvery(
      PreferenceActions.REQUEST_UNIT_PREFERENCES,
      REQUEST_UNIT_PREFERENCES
    ),
    takeEvery(PreferenceActions.UPDATE_UNIT_PREFERENCE, UPDATE_UNIT_PREFERENCE),
    takeEvery(PreferenceActions.CREATE_UNIT_PREFERENCE, CREATE_UNIT_PREFERENCE),
    takeEvery(PreferenceActions.DELETE_UNIT_PREFERENCE, DELETE_UNIT_PREFERENCE),
    takeEvery(
      PreferenceActions.REQUEST_DEFAULT_UNIT_PREFERENCES,
      REQUEST_DEFAULT_UNIT_PREFERENCES
    ),
  ]);
}
