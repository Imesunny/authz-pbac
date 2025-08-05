export class OrganisationResponseDto {
  id: string;
  organisationId: string;
  organisationName: string;
  partnerId: string;
  logo: string;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class UpdateOrganisationDto {
  logo?: string;
  chirpStackId?: string;
}

export class createChirpStackOrgDTO {
  orgId: string;
  gatewayId: string;
}
