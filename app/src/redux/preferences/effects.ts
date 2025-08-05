import { UnitPreference } from "@/pages/profile/unitPreferences/types";
import api from "@/utilities/api";
import {
  getToModel,
  putToModel,
  postToModel,
  delToModel,
} from "@/utilities/effectUtility";
import {
  DefaultPreferenceModel,
  PreferenceModel,
} from "./models/preferenceModel";

export default class PreferenceEffects {
  static getUnitPreferences() {
    return getToModel(PreferenceModel, api.UNIT_PREFERENCES);
  }

  static getDefaultUnitPreferences() {
    return getToModel(DefaultPreferenceModel, api.DEFAULT_UNIT_PREFERENCES);
  }
  static updateUnitPreference(id: string, preference: Partial<UnitPreference>) {
    return putToModel(
      PreferenceModel,
      api.UNIT_PREFERENCE.replace(":id", id),
      preference
    );
  }

  static createUnitPreference(preference: any) {
    return postToModel(PreferenceModel, api.UNIT_PREFERENCES, preference);
  }

  static deleteUnitPreference(id: string) {
    return delToModel(PreferenceModel, api.UNIT_PREFERENCE.replace(":id", id));
  }
}
