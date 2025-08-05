import api from "@/utilities/api";
import {
  delToModel,
  getToModel,
  postToModel,
  putToModel,
} from "@/utilities/effectUtility";
import PresignUploadInventoryInvoice from "@/utilities/uploadUtils/presignUploadDocument";
import FarmSelectors from "../farm/farmSelectors";
import { store } from "../store";
import InventoryModel from "./models/getModels/inventoryModel";
import { SubCategoryModel } from "./models/getModels/subCategoryModel";
import { FileModel, FileSignedUrlModel } from "./models/getModels/fileModel";

class InventoryEffects {
  static getInventories() {
    const selectedFarmId = FarmSelectors.SelectSelectedFarmId(store.getState());
    return getToModel(InventoryModel, `${api.INVENTORIES}/${selectedFarmId}`);
  }

  static getSubCategories() {
    return getToModel(SubCategoryModel, api.SUBCATEGORIES);
  }

  static createInventory(payload: InventoryModel) {
    return postToModel(InventoryModel, api.INVENTORIES, payload);
  }

  static createProduct(payload: InventoryModel) {
    return postToModel(InventoryModel, api.PRODUCTS, payload);
  }

  static patchInventory(payload: { id: string; data: InventoryModel }) {
    return putToModel(
      InventoryModel,
      api.INVENTORY.replace(":inventoryId", payload.id),
      payload.data
    );
  }

  static deleteInventory(id: string) {
    return delToModel(
      InventoryModel,
      api.INVENTORY.replace(":inventoryId", id)
    );
  }

  static presignInventoryUpload(files: any, inventoryId: string) {
    return PresignUploadInventoryInvoice(files, inventoryId);
  }

  static deleteInventoryInvoice(
    uploadId: string,
    inventoryId: string,
    farmId: string
  ) {
    return delToModel(
      FileModel,
      api.INVENTORY_INVOICE.replace(":inventoryId", inventoryId)
        .replace(":farmId", farmId)
        .replace(":uploadId", uploadId)
    );
  }

  static viewInventoryInvoice(
    uploadId: string,
    inventoryId: string,
    farmId: string
  ) {
    return getToModel(
      FileSignedUrlModel,
      api.INVENTORY_INVOICE.replace(":inventoryId", inventoryId)
        .replace(":farmId", farmId)
        .replace(":uploadId", uploadId)
    );
  }
}

export default InventoryEffects;
