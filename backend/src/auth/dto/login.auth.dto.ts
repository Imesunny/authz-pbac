import { IsString, IsNotEmpty, IsPhoneNumber } from 'class-validator';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';

export class LoginAuthDto {
  @IsPhoneNumber()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotBlank()
  password: string;
}

export class ReqUser {
  organisationId: string;
  phone: string;
  idUser: string;
  isVerifiedByAdmin: boolean;
  role: string;
}
