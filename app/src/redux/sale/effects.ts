import api from "@/utilities/api";
import {
  delToModel,
  getToModel,
  patchToModel,
  postToModel,
} from "@/utilities/effectUtility";
import SaleModel from "./models/saleModel";
import { sale, saleInvoice } from "@/pages/sales/type";
import SaleInvoiceModel from "./models/saleInvoiceModel";

export default class SaleEffects {
  static requestSale(farmId: string) {
    return getToModel(SaleModel, api.SALES.replace(":farmId", farmId));
  }
  static createSale(payload: SaleModel, farmId: string) {
    return postToModel(
      SaleModel,
      api.SALES.replace(":farmId", farmId),
      payload
    );
  }
  static updateSale(payload: sale, saleId: string, farmId: string) {
    return patchToModel(
      SaleModel,
      api.SALE_ID.replace(":saleId", saleId).replace(":farmId", farmId),
      payload
    );
  }
  static deleteSale(saleId: string, farmId: string) {
    return delToModel(
      SaleModel,
      api.SALE_ID.replace(":saleId", saleId).replace(":farmId", farmId)
    );
  }
  static requestSaleConvert(saleId: string, farmId: string) {
    return getToModel(
      SaleModel,
      api.SALE_CONVERT.replace(":saleId", saleId).replace(":farmId", farmId)
    );
  }
  static requestSaleInvoiceDetails(saleId: string, farmId: string) {
    return getToModel(
      SaleInvoiceModel,
      api.SALE_INVOICE.replace(":saleId", saleId).replace(":farmId", farmId)
    );
  }
  static updateSaleInvoiceDetails(invoicePayload: saleInvoice, farmId: string) {
    return patchToModel(
      SaleInvoiceModel,
      api.SALE_INVOICE.replace(":saleId", invoicePayload.id).replace(
        ":farmId",
        farmId
      ),
      invoicePayload
    );
  }
}
