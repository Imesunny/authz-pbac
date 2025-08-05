import { capitalize } from "lodash";

export type address = {
  id?: string;
  state: string;
  pinCode: string;
  area: string;
  country: string;
  city: string;
  type: AddressType;
};

export enum AddressType {
  Shipping = "shipping",
  Billing = "billing",
  Customer = "customer",
}

export const AddressTypeOptions = [
  {
    label: capitalize(AddressType.Shipping),
    value: AddressType.Shipping,
  },
  {
    label: capitalize(AddressType.Billing),
    value: AddressType.Billing,
  },
  {
    label: capitalize(AddressType.Customer),
    value: AddressType.Customer,
  },
];

export type addressValues = {
  id?: string;
  shippingAddress: {
    state: string;
    pinCode: string;
    area: string;
    country: string;
    city: string;
  };
  billingAddress: {
    state: string;
    pinCode: string;
    area: string;
    country: string;
    city: string;
  };
};

export type BankDetail = {
  bankName: string;
  accountNo: string;
  ifscCode: string;
  branch: string;
};

type Legal = {
  fssai: string;
  gst: string;
  pan: string;
  tan: string;
};

export type customerPayload = {
  name: string;
  ownerName: string;
  email: string;
  phoneNumber: string;
  addresses: address[];
  bankDetail: BankDetail;
  legal: Legal;
};

export interface customerformPayload extends BankDetail, Legal {
  name: string;
  ownerName: string;
  email: string;
  phoneNumber: string;
}

export type Customer = {
  id: string;
  name: string;
  ownerName: string;
  email: string;
  customerEmail?: string;
  phoneNumber: string;
  organisationId: string;
  addresses: address[];
  bankDetail: BankDetail;
  legal: Legal;
};
