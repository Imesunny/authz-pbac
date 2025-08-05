import api from "@/utilities/api";
import {
  delToModel,
  getToModel,
  patchToModel,
  postToModel,
} from "@/utilities/effectUtility";
import CustomerModel from "./models/customerModel";
import { Customer } from "@/pages/customer/types";

export default class CustomerEffects {
  static requestCustomer() {
    return getToModel(CustomerModel, api.CUSTOMERS);
  }
  static createCustomer(payload: CustomerModel) {
    return postToModel(CustomerModel, api.CUSTOMERS, payload);
  }
  static updateCustomer(payload: Customer, customerId: string) {
    return patchToModel(
      CustomerModel,
      api.CUSTOMER_ID.replace(":customerId", customerId),
      payload
    );
  }
  static deleteCustomer(customerId: string) {
    return delToModel(
      CustomerModel,
      api.CUSTOMER_ID.replace(":customerId", customerId)
    );
  }
}
