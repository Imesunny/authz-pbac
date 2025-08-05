import { AddressEntity } from '@shared/entity/address.entity';

export class BankDetail {
  bankName: string;
  accountNo: string;
  ifscCode: string;
  branch: string;
}

export class LegalEntity {
  fssai: string;
  gst: string;
  pan: string;
  tan: string;
}

export class CustomerEntity {
  id: string;
  name: string;
  ownerName: string;
  phoneNumber: string;
  email: string;
  organisationId: string;
  bankDetail: BankDetail;
  legal: LegalEntity;
  addresses: AddressEntity[];
}

export class CreateCustomerEntity {
  name: string;
  ownerName: string;
  phoneNumber: string;
  email: string;
  organisationId: string;
  bankDetail?: BankDetail;
  legal?: LegalEntity;
  addresses?: AddressEntity[];
}

export class UpdateCustomerEntity {
  name: string;
  ownerName: string;
  phoneNumber: string;
  email: string;
  bankDetail: BankDetail;
  legal: LegalEntity;
  addresses?: AddressEntity[];
}
