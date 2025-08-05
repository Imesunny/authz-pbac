import { UserRole } from '@user/dto/create.user.dto';

export class Orgs {
  organisationId: string;
  assingedRoles: UserRole[];
}

export class UserEntity {
  id?: string;
  userId: string;

  //role: UserRole;

  //organisationId: string;

  createdBy: string;

  // updatedBy: string;

  createdDate: Date;
  orgs: Orgs[];
  // updatedDate: Date;
}

export class OrganisationEntity {
  id: string;
  organisationId: string;
  organisationName: string;
  chirpStackId: string;
  logo: string;
  partnerId: string;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class CreateOrganisationEntity {
  organisationId: string;
  organisationName: string;
  // logo: string;
  // partnerId: string;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class UpdateUserEntity {
  id?: string;
  userId?: string;
  createdBy?: string;

  createdDate?: Date;
  updatedBy?: string;

  orgs?: Orgs[];
  updatedDate?: Date;
}
