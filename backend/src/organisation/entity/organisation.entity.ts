export class OrganisationEntity {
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

export class UpdateOrganisationEntity {
  organisationId?: string;
  organisationName?: string;
  chirpStackId?: string;
  partnerId?: string;
  logo?: string;
  updatedBy: string;
  updatedDate: Date;
}
