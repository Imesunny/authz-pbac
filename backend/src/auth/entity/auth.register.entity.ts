import { UserRole } from '@user/dto/create.user.dto';

export class RegisterEntity {
  phone: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  email: string;
  address: string;
  organisationName: string;
  organisationId: string;
  password: string;
  createdDate: Date;
  updatedDate: Date;
}
