import BaseReducer from "@/utilities/baseReducer";
import PreferenceActions from "./actions";
import { UnitPreference } from "@/pages/profile/unitPreferences/types";

const initialState = {
  unitPreferences: [],
  selectedPreference: null,
  defaultUnitPreferences: null,
};

export default BaseReducer(initialState, {
  [PreferenceActions.REQUEST_DEFAULT_UNIT_PREFERENCES_FINISHED](state, action) {
    return {
      ...state,
      defaultUnitPreferences: Array.isArray(action.payload)
        ? action.payload
        : [],
    };
  },
  [PreferenceActions.REQUEST_UNIT_PREFERENCES_FINISHED](state, action) {
    return {
      ...state,
      unitPreferences: Array.isArray(action.payload) ? action.payload : [],
    };
  },

  [PreferenceActions.CREATE_UNIT_PREFERENCE_FINISHED](state, action) {
    return {
      ...state,
      unitPreferences: [...state.unitPreferences, action.payload],
    };
  },

  [PreferenceActions.UPDATE_UNIT_PREFERENCE_FINISHED](state, action) {
    return {
      ...state,
      unitPreferences: state.unitPreferences.map((pref: UnitPreference) =>
        pref.parameterId === action.payload.parameterId
          ? { ...pref, ...action.payload }
          : pref
      ),
    };
  },

  [PreferenceActions.DELETE_UNIT_PREFERENCE_FINISHED](state, action) {
    return {
      ...state,
      unitPreferences: state.unitPreferences.filter(
        (pref: UnitPreference) => pref.parameterId !== action.payload
      ),
    };
  },

  [PreferenceActions.SET_SELECTED_PREFERENCE](state, action) {
    return {
      ...state,
      selectedPreference: action.payload,
    };
  },

  [PreferenceActions.UPDATE_PREFERENCE_LOCALLY](state, action) {
    return {
      ...state,
      selectedPreference: action.payload.preference,
      unitPreferences: action.payload.preferences,
    };
  },
});
