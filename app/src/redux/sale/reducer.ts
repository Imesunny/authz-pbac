import BaseReducer from "@/utilities/baseReducer";
import SalesActions from "./actions";
import { saleNormalizeSchema } from "./schema";

export const initialState = {
  sales: {},
  selectedSale: null,
  invoice: null,
};

export default BaseReducer(
  initialState,
  {
    [SalesActions.REQUEST_SALE_FINISHED](state, action) {
      return {
        ...state,
        sales:
          Array.isArray(action.payload) && action.payload.length > 0
            ? saleNormalizeSchema(action.payload)
            : {},
      };
    },
    [SalesActions.SELECT_SALE](state, action) {
      return {
        ...state,
        selectedSale: action.payload,
      };
    },
    [SalesActions.UNSELECT_SALE](state) {
      return {
        ...state,
        selectedSale: null,
      };
    },
    [SalesActions.UPDATE_SALE_LOCALLY](state, action) {
      const sale = action.payload;
      const saleId = sale.id;

      return {
        ...state,
        selectedSale: state.selectedSale ? sale : null,
        sales: {
          entities: {
            sales: {
              ...state.sales.entities.sales,
              [saleId]: sale,
            },
          },
          result: state.sales.result,
        },
      };
    },

    [SalesActions.DELETE_SALE_LOCALLY](state, action) {
      const saleId = action.payload;

      if (!state.sales.entities.sales[saleId]) {
        return state;
      }

      const { [saleId]: _, ...remainingSale } = state.sales.entities.sales;

      return {
        ...state,
        sales: {
          entities: {
            sales: remainingSale,
          },
          result: state.sales.result.filter((id: string) => id !== saleId),
        },
        selectedSale: null,
      };
    },
    [SalesActions.SALE_INVOICE_DETAILS_FINISHED](state, action) {
      return {
        ...state,
        invoice: action.payload,
      };
    },
  },
  false
);
