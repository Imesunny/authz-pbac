import {
  IsString,
  IsNotEmpty,
  Matches,
  IsPhoneNumber,
  MaxLength,
} from 'class-validator';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';

export class RegisterAuthDto {
  @IsString()
  @IsNotBlank()
  @MaxLength(35)
  @Matches(/^[A-Za-z]+$/)
  firstName: string;

  @IsString()
  @IsNotBlank()
  @MaxLength(35)
  @Matches(/^[A-Za-z]+$/)
  lastName: string;

  @IsNotEmpty()
  @IsPhoneNumber()
  @IsNotBlank()
  phone: string;

  @IsString()
  email: string;

  @IsNotBlank()
  @IsString()
  @MaxLength(300)
  address: string;

  @IsString()
  @MaxLength(50)
  organisationName: string;

  @IsString()
  @IsNotBlank()
  password: string;
}
