export class CreatePreferenceDto {
  parameterName: string;
  parameterId: string;
  defaultUnit: string;
  userPreferredUnit: string;
  organisationId: string;
}

export class UpdatePreferenceDto {
  parameterName?: string;
  parameterId?: string;
  defaultUnit?: string;
  userPreferredUnit?: string;
}

export class PreferenceResponseDto {
  id: string;
  parameterName: string;
  parameterId: string;
  defaultUnit: string;
  userPreferredUnit: string;
  organisationId: string;
  createdAt: Date;
  updatedAt: Date;
}
