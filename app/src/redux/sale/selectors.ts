import { normalizeData } from "@/types/normalize";
import { createSelector } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { saleDenormalizeSchema } from "./schema";
import { sale, saleInvoice } from "@/pages/sales/type";
import {
  makeSelectErrorModel,
  makeSelectFieldErrors,
} from "../error/errorSelector";

class SalesSelectors {
  static SelectSaleList = (state: RootState): normalizeData =>
    state?.sales?.sales;

  static SelectDenormalizeSale = createSelector(
    SalesSelectors.SelectSaleList,
    (normalizedSales) => saleDenormalizeSchema(normalizedSales)
  );

  static SelectSelectedSale = (state: RootState): sale =>
    state?.sales?.selectedSale;

  static SelectSelectedSaleInvoice = (state: RootState): saleInvoice =>
    state?.sales?.invoice;

  static SelectSaleBySaleId = (
    state: RootState,
    saleId: string | undefined
  ) => {
    const sales = this.SelectDenormalizeSale(state);

    const sale = sales ? sales.find((sale: sale) => sale.id === saleId) : {};

    return sale;
  };
  static SelectCreateSaleFieldErrors = createSelector(
    makeSelectErrorModel(),
    makeSelectFieldErrors(),
    (_, fieldErrors) => fieldErrors
  );
  static SelectUpdateSaleFieldErrors = createSelector(
    makeSelectErrorModel(),
    makeSelectFieldErrors(),
    (_, fieldErrors) => fieldErrors
  );
}

export default SalesSelectors;
