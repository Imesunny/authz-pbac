import {
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AddressDTO, CreateAddressDTO } from '@shared/dto/dto';

export class BankDetail {
  @IsString()
  @IsOptional()
  @Min(3)
  bankName: string;

  @IsString()
  @IsOptional()
  @Min(3)
  accountNo: string;

  @IsString()
  @IsOptional()
  @Min(3)
  ifscCode: string;

  @IsString()
  @IsOptional()
  @Min(3)
  branch: string;
}

export class Legal {
  @IsString()
  @IsOptional()
  fssai: string;

  @IsString()
  @IsOptional()
  @Matches(/\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}/)
  gst: string;

  @IsString()
  @IsOptional()
  @Matches(/^([a-zA-Z]){5}([0-9]){4}([a-zA-Z]){1}?$/)
  pan: string;

  @IsString()
  @IsOptional()
  @Min(3)
  tan: string;
}

export class CreateCustomerDTO {
  @IsString()
  name: string;

  @IsString()
  ownerName: string;

  @IsString()
  @Length(10, 10)
  phoneNumber: string;

  @IsString()
  @IsOptional()
  @Matches(
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  )
  email: string;

  @ValidateNested({ each: true })
  @Type(() => CreateAddressDTO)
  addresses: CreateAddressDTO[];

  @Type(() => BankDetail)
  bankDetail?: BankDetail;

  @Type(() => Legal)
  legal?: Legal;
}

export class UpdateCustomerDTO {
  @IsString()
  @IsOptional()
  name: string;

  @IsString()
  @IsOptional()
  ownerName: string;

  @IsString()
  @IsOptional()
  @Length(10, 10)
  phoneNumber: string;

  @IsString()
  @IsOptional()
  @Matches(
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  )
  email: string;

  @ValidateNested({ each: true })
  @Type(() => CreateAddressDTO)
  addresses: CreateAddressDTO[];

  @Type(() => BankDetail)
  bankDetail: BankDetail;

  @Type(() => Legal)
  legal: Legal;
}

export class CustomerDTO {
  id: string;
  name: string;
  ownerName: string;
  phoneNumber: string;
  email: string;
  organisationId: string;
  bankDetail: BankDetail;
  legal: Legal;
  addresses?: AddressDTO[];
}
