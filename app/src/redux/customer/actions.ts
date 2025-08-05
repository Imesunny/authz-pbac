import { Customer, customerPayload } from "@/pages/customer/types";
import { createAction } from "@/utilities/actionUtility";

const CustomerActions = {
  REQUEST_CUSTOMER: "customer/REQUEST_CUSTOMER",
  REQUEST_CUSTOMER_FINISHED: "customer/REQUEST_CUSTOMER_FINISHED",
  CREATE_CUSTOMER: "customer/CREATE_CUSTOMER",
  CREATE_CUSTOMER_FINISHED: "customer/CREATE_CUSTOMER_FINISHED",
  SELECT_CUSTOMER: "customer/SELECT_CUSTOMER",
  UNSELECT_CUSTOMER: "customer/UNSELECT_CUSTOMER",
  UPDATE_CUSTOMER: "customer/UPDATE_CUSTOMER",
  UPDATE_CUSTOMER_FINISHED: "customer/UPDATE_CUSTOMER_FINISHED",
  UPDATE_CUSTOMER_LOCALLY: "customer/UPDATE_CUSTOMER_LOCALLY",
  DELETE_CUSTOMER: "customer/DELETE_CUSTOMER",
  DELETE_CUSTOMER_FINISHED: "customer/DELETE_CUSTOMER_FINISHED",
  DELETE_CUSTOMER_LOCALLY: "customer/DELETE_CUSTOMER_LOCALLY ",

  requestCustomer() {
    return createAction(this.REQUEST_CUSTOMER);
  },
  addCustomer(payload: customerPayload) {
    return createAction(this.CREATE_CUSTOMER, payload);
  },
  updateCustomer(payload: any) {
    return createAction(this.UPDATE_CUSTOMER, payload);
  },
  updateCustomerLocally(payload: Customer) {
    return createAction(this.UPDATE_CUSTOMER_LOCALLY, payload);
  },
  selectCustomer(payload: Customer) {
    return createAction(this.SELECT_CUSTOMER, payload);
  },
  unSelectCustomer() {
    return createAction(this.UNSELECT_CUSTOMER);
  },
  deleteCustomer(saleId: string) {
    return createAction(this.DELETE_CUSTOMER, saleId);
  },
  deleteCustomerLocally(saleId: string) {
    return createAction(this.DELETE_CUSTOMER_LOCALLY, saleId);
  },
};
export default CustomerActions;
