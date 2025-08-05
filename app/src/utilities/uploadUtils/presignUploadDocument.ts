import PresignResponseModel from "@/models/PresignResponseModel";
import ErrorModel from "@/models/error/errorModel";
import FarmSelectors from "@/redux/farm/farmSelectors";
import { store } from "@/redux/store";
import api from "../api";
import { putToModel } from "../effectUtility";
import { put } from "../httpClient";
import { getMimeTypeFromName } from "../nameUtils";
import { imageToBinary } from "../typeConversion";

const calculateSHA256 = async (file: any) => {
  const arrayBuffer = await file.arrayBuffer();

  const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);

  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return hashHex;
};

async function getHashCode(file: any) {
  const hash = await calculateSHA256(file);

  const fileType = getMimeTypeFromName(file);

  return {
    fileName: file.name,
    sha256: hash.toString(),
    contentType: fileType,
    size: file.size,
  };
}

async function uploadDocumentByPresignLinks(payload: any, file: any) {
  await put(payload.url, file, {}, false);
}

async function getInventoryInvoicePreSignURL(
  files: any,
  inventoryId: string,
  originalFiles: any
) {
  const preUploadPayload = {
    files,
    inventoryId,
  };

  const farmId = FarmSelectors.SelectSelectedFarmId(store.getState());

  const preUploadResponse: any = await putToModel(
    PresignResponseModel,
    api.INVENTORY_INVOICE_UPLOAD.replace(":farmId", farmId),
    preUploadPayload
  );

  if (preUploadResponse instanceof ErrorModel) {
    return preUploadResponse;
  }

  const uploadPromises = preUploadResponse.payload.map((response: any) => {
    const file = originalFiles.find(
      (originalFile: any) => originalFile.name === response.fileName
    );

    return uploadDocumentByPresignLinks(response, imageToBinary(file));
  });

  await Promise.all(uploadPromises);
}

async function uploadInventoryInvoice(file: any) {
  return await getHashCode(file);
}

export default async function PresignUploadInventoryInvoice(
  files: any,
  inventoryId: string
) {
  const uploadPromises = files.map((file: any) => uploadInventoryInvoice(file));
  const filesWithSha256 = await Promise.all(uploadPromises);
  await getInventoryInvoicePreSignURL(filesWithSha256, inventoryId, files);

  // store.dispatch(InventoryActions.fetchInventories());
}
