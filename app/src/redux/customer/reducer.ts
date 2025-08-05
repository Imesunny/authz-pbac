import BaseReducer from "@/utilities/baseReducer";
import CustomerActions from "./actions";
import { customerNormalizeSchema } from "./schema";

export const initialState = {
  customers: {},
  selectedCustomer: null,
};

export default BaseReducer(
  initialState,
  {
    [CustomerActions.REQUEST_CUSTOMER_FINISHED](state, action) {
      return {
        ...state,
        customers:
          Array.isArray(action.payload) && action.payload.length > 0
            ? customerNormalizeSchema(action.payload)
            : {},
      };
    },
    [CustomerActions.SELECT_CUSTOMER](state, action) {
      return {
        ...state,
        selectedCustomer: action.payload,
      };
    },
    [CustomerActions.UNSELECT_CUSTOMER](state) {
      return {
        ...state,
        selectedCustomer: null,
      };
    },
    [CustomerActions.UPDATE_CUSTOMER_LOCALLY](state, action) {
      const customer = action.payload;
      const customerId = customer.id;

      return {
        ...state,
        selectedCustomer: state.selectedCustomer ? customer : null,
        customers: {
          entities: {
            customers: {
              ...state.customers.entities.customers,
              [customerId]: customer,
            },
          },
          result: state.customers.result,
        },
      };
    },
    [CustomerActions.DELETE_CUSTOMER_LOCALLY](state, action) {
      const customerId = action.payload;

      if (!state.customers.entities.customers[customerId]) {
        return state;
      }

      const { [customerId]: _, ...remainingCustomer } =
        state.customers.entities.customers;

      return {
        ...state,
        customers: {
          entities: {
            customers: remainingCustomer,
          },
          result: state.customers.result.filter(
            (id: string) => id !== customerId
          ),
        },
        selectedCustomer: null,
      };
    },
  },
  false
);
