import { UnitPreference } from "@/pages/profile/unitPreferences/types";
import { RootState } from "../store";

export default class PreferenceSelectors {
  static SelectUnitPreferences = (state: RootState): UnitPreference[] =>
    state?.preferences?.unitPreferences;

  static SelectSelectedPreference = (state: RootState): UnitPreference | null =>
    state?.preferences?.selectedPreference;

  static SelectDefaultUnitPreferences = (state: RootState): UnitPreference[] =>
    state?.preferences?.defaultUnitPreferences;
}
