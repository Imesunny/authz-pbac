import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export enum AddressType {
  Shipping = 'shipping',
  Billing = 'billing',
  Customer = 'customer',
}

export class CreateAddressDTO {
  @IsString()
  @IsNotEmpty()
  state: string;

  @IsString()
  @IsNotEmpty()
  pinCode: string;

  @IsString()
  @IsNotEmpty()
  area: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsEnum(AddressType)
  type: AddressType;
}

export class AddressDTO {
  id?: string;
  state: string;
  pinCode: string;
  area: string;
  city: string;
  country: string;
  type: AddressType;
}
