import { AddressType } from '@shared/dto/dto';
import { mongoIDType } from '@database/mng-utils';

export class AddressEntity {
  id?: string;
  state: string;
  pinCode: string;
  area: string;
  city: string;
  country: string;
  type: AddressType;
}
