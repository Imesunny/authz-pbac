import { normalizeData } from "@/types/normalize";
import { createSelector } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { customerDenormalizeSchema } from "./schema";
import {
  makeSelectErrorModel,
  makeSelectFieldErrors,
} from "../error/errorSelector";
import { Customer } from "@/pages/customer/types";

class CustomerSelectors {
  static SelectCustomerList = (state: RootState): normalizeData =>
    state?.customers?.customers;
  static SelectSelectedCustomer = (state: RootState): Customer =>
    state?.customers?.selectedCustomer;

  static SelectDenormalizeCustomer = createSelector(
    CustomerSelectors.SelectCustomerList,
    (normalizedCustomers) => customerDenormalizeSchema(normalizedCustomers)
  );

  static SelectCreateCustomerFieldErrors = createSelector(
    makeSelectErrorModel(),
    makeSelectFieldErrors(),
    (_, fieldErrors) => fieldErrors
  );
  static SelectUpdateCustomerFieldErrors = createSelector(
    makeSelectErrorModel(),
    makeSelectFieldErrors(),
    (_, fieldErrors) => fieldErrors
  );
}

export default CustomerSelectors;
