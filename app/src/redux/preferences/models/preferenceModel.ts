import { BaseModel } from "sjs-base-model";

export class PreferenceModel extends BaseModel {
  id = null;
  parameterName = null;
  parameterId = null;
  defaultUnit = null;
  userPreferredUnit = null;
  organisationId = null;
  possibleConversions = null;

  constructor(data: Partial<PreferenceModel>) {
    super();
    this.update(data);
  }
}

export class DefaultPreferenceModel extends BaseModel {
  parameterId = null;
  uiLabel = null;
  defaultUnit = null;
  possibleConversions = null;

  constructor(data: Partial<DefaultPreferenceModel>) {
    super();
    this.update(data);
  }
}
