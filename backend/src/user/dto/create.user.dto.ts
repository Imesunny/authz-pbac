import {
  IsString,
  IsEnum,
  MaxLength,
  Matches,
  IsNotEmpty,
  IsPhoneNumber,
  // IsEmail,
  IsArray,
  ArrayNotEmpty,
} from 'class-validator';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';

export enum UserRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  FARM_MANAGER = 'FARM_MANAGER',
  AGRONOMIST = 'AGRONOMIST',
  VIEWER = 'VIEWER',
  INTERNAL_SUPPORT = 'INTERNAL_SUPPORT',
  INTERNAL_IOT_SUPPORT = 'INTERNAL_IOT_SUPPORT',
}

export class Orgs {
  organisationId: string;
  assingedRoles: UserRole[];
}

export class CreateUserDto {
  @IsString()
  @IsNotBlank()
  userId: string;

  @IsEnum(UserRole)
  role: UserRole;

  @IsString()
  @IsNotBlank()
  organisationId: string;

  // @IsString()
  // @IsNotBlank()
  // firstName: string;

  // @IsString()
  // @IsNotBlank()
  // lastName: string;

  // @IsEmail()
  // email: string;

  // @IsString()
  // @IsNotBlank()
  // address: string;
}

export class CreateOrgUserDto {
  @IsString()
  @IsNotBlank()
  @MaxLength(35)
  firstName: string;

  @IsString()
  @IsNotBlank()
  @MaxLength(35)
  lastName: string;

  @IsNotEmpty()
  @IsPhoneNumber()
  @IsNotBlank()
  phone: string;

  // @IsEmail()
  // email: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(UserRole, { each: true })
  roles: UserRole[];

  // @IsString()
  // @MaxLength(300)
  // address: string;

  // @IsString()
  // @MaxLength(50)
  // organisationName: string;

  // @IsString()
  // @IsNotBlank()
  // password: string;
}

export class UserResponseDto {
  userId: string;

  roles?: UserRole[];

  // organisationId: string;

  firstName: string;

  lastName: string;
  phone: string;
  email?: string;

  address?: string;

  createdBy: string;

  createdDate: Date;

  orgs: Orgs[];
}

export class UpdateUserDto {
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

  // @IsEmail()
  // email: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(UserRole, { each: true })
  roles: UserRole[];

  // @IsString()
  // @MaxLength(300)
  // address: string;

  // @IsString()
  // @MaxLength(50)
  // organisationName: string;
}
