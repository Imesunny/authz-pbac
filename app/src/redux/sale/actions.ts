import { sale, saleInvoiceField, salePayload } from "@/pages/sales/type";
import { createAction } from "@/utilities/actionUtility";

const SaleActions = {
  REQUEST_SALE: "sale/REQUEST_SALE",
  REQUEST_SALE_FINISHED: "sale/REQUEST_SALE_FINISHED",
  CREATE_SALE: "sale/CREATE_SALE",
  CREATE_SALE_FINISHED: "sale/CREATE_SALE_FINISHED",
  SELECT_SALE: "sale/SELECT_SALE",
  UNSELECT_SALE: "sale/UNSELECT_SALE",
  UPDATE_SALE: "sale/UPDATE_SALE",
  UPDATE_SALE_FINISHED: "sale/UPDATE_SALE_FINISHED",
  UPDATE_SALE_LOCALLY: "sale/UPDATE_SALE_LOCALLY",
  DELETE_SALE: "sale/DELETE_SALE",
  DELETE_SALE_FINISHED: "sale/DELETE_SALE_FINISHED",
  DELETE_SALE_LOCALLY: "sale/DELETE_SALE_LOCALLY ",
  CONVERT_SALE: "sale/CONVERT_SALE",
  CONVERT_SALE_FINISHED: "sale/CONVERT_SALE_FINISHED",
  SALE_INVOICE_DETAILS: "sale/SALE_INVOICE_DETAILS",
  SALE_INVOICE_DETAILS_FINISHED: "sale/SALE_INVOICE_DETAILS_FINISHED",
  UPDATE_SALE_INVOICE_DETAILS: "sale/UPDATE_SALE_INVOICE_DETAILS",
  UPDATE_SALE_INVOICE_DETAILS_FINISHED:
    "sale/UPDATE_SALE_INVOICE_DETAILS_FINISHED",

  requestSale() {
    return createAction(this.REQUEST_SALE);
  },
  addSale(payload: salePayload) {
    return createAction(this.CREATE_SALE, payload);
  },
  updateSale(payload: any) {
    return createAction(this.UPDATE_SALE, payload);
  },
  selectSale(payload: sale) {
    return createAction(this.SELECT_SALE, payload);
  },
  unSelectSale() {
    return createAction(this.UNSELECT_SALE);
  },
  updateSaleLocally(payload: sale) {
    return createAction(this.UPDATE_SALE_LOCALLY, payload);
  },
  deleteSale(saleId: string) {
    return createAction(this.DELETE_SALE, saleId);
  },
  deleteSaleLocally(saleId: string) {
    return createAction(this.DELETE_SALE_LOCALLY, saleId);
  },
  convertSale(sale: sale) {
    return createAction(this.CONVERT_SALE, sale);
  },
  getSaleInvoiceDetails(saleId: string) {
    return createAction(this.SALE_INVOICE_DETAILS, saleId);
  },
  updateSaleInvoiceDetails(payload: saleInvoiceField) {
    return createAction(this.UPDATE_SALE_INVOICE_DETAILS, payload);
  },
};
export default SaleActions;
