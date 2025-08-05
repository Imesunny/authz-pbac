import { SetMetadata } from '@nestjs/common';

export const AllowUnauthorizedRequest = () =>
  SetMetadata('allowUnauthorizedRequest', true);
export const AllowWithoutOrganisationIdHeaderRequest = () =>
  SetMetadata('allowWithoutOrganisationIdHeaderRequest', true);
