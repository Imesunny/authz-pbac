export interface UnitPreference {
  id: string;
  parameterName: string;
  parameterId: string;
  defaultUnit: string;
  userPreferredUnit: string;
  organisationId?: string;
}

export interface DefaultUnitPreference {
  parameterId: string;
  uiLabel: string;
  defaultUnit: string;
  possibleConversions: string[];
}
