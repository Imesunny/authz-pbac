import { UnitPreference } from "@/pages/profile/unitPreferences/types";
import { createAction } from "@/utilities/actionUtility";

const PreferenceActions = {
  // Action Types
  REQUEST_UNIT_PREFERENCES: "Preferences/REQUEST_UNIT_PREFERENCES",
  REQUEST_UNIT_PREFERENCES_FINISHED:
    "Preferences/REQUEST_UNIT_PREFERENCES_FINISHED",
  UPDATE_UNIT_PREFERENCE: "Preferences/UPDATE_UNIT_PREFERENCE",
  UPDATE_UNIT_PREFERENCE_FINISHED:
    "Preferences/UPDATE_UNIT_PREFERENCE_FINISHED",
  CREATE_UNIT_PREFERENCE: "Preferences/CREATE_UNIT_PREFERENCE",
  CREATE_UNIT_PREFERENCE_FINISHED:
    "Preferences/CREATE_UNIT_PREFERENCE_FINISHED",
  DELETE_UNIT_PREFERENCE: "Preferences/DELETE_UNIT_PREFERENCE",
  DELETE_UNIT_PREFERENCE_FINISHED:
    "Preferences/DELETE_UNIT_PREFERENCE_FINISHED",
  SET_SELECTED_PREFERENCE: "Preferences/SET_SELECTED_PREFERENCE",
  UPDATE_PREFERENCE_LOCALLY: "Preferences/UPDATE_PREFERENCE_LOCALLY",

  REQUEST_DEFAULT_UNIT_PREFERENCES:
    "Preferences/REQUEST_DEFAULT_UNIT_PREFERENCES",
  REQUEST_DEFAULT_UNIT_PREFERENCES_FINISHED:
    "Preferences/REQUEST_DEFAULT_UNIT_PREFERENCES_FINISHED",

  fetchDefaultUnitPreferences() {
    return createAction(this.REQUEST_DEFAULT_UNIT_PREFERENCES);
  },

  fetchUnitPreferences() {
    return createAction(this.REQUEST_UNIT_PREFERENCES);
  },

  createUnitPreference(preference: Partial<UnitPreference>) {
    return createAction(this.CREATE_UNIT_PREFERENCE, preference);
  },

  updateUnitPreference(
    fieldName: string,
    parameterId: string,
    preference: Partial<UnitPreference>
  ) {
    return createAction(
      this.UPDATE_UNIT_PREFERENCE,
      { parameterId, preference },
      false,
      { scope: fieldName }
    );
  },

  deleteUnitPreference(parameterId: string) {
    return createAction(this.DELETE_UNIT_PREFERENCE, parameterId);
  },

  setSelectedPreference(preference: UnitPreference | null) {
    return createAction(this.SET_SELECTED_PREFERENCE, preference);
  },

  updatePreferenceLocally(
    preference: UnitPreference,
    preferences: { [key: string]: UnitPreference } | null
  ) {
    return createAction(this.UPDATE_PREFERENCE_LOCALLY, {
      preference,
      preferences,
    });
  },
};

export default PreferenceActions;
