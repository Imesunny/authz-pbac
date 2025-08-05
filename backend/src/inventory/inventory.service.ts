import { forwardRef, Inject, Injectable } from '@nestjs/common';
import {
  BadRequestHTTPException,
  NotFoundHTTPException,
} from '@shared/error/error';
import {
  CreateInventoryEntity,
  InventoryEntity,
  UpdateInventoryEntity,
} from '@inventory/entity/inventory.entity';
import { File } from '@shared/dto/s3';
import { InventoryRepo } from '@inventory/repo/inventory.repo';
import { FarmService } from '@farm/farm.service';
import { S3Service } from '@shared/aws/s3.service';
import { ConfigurationService } from '@configuration/configuration.service';
import {
  InVoiceUploadReqDTO,
  UploadResponseDTO,
} from '@inventory/dto/inventory.dto';
import * as path from 'path';
import Meta from '@shared/aws/const';
import { v4 as uuidv4 } from 'uuid';
import { RequestContext } from '@shared/context/context.request';

const preSignedURLExpires = 600; // seconds
const uploadInvoiceS3Path = 'uploads/organisations/';
import { InventoryRevenue } from '@cost-management/dto/revenue.analysis.dto';
import { SensorService } from '@sensor/sensor.service';
import { SensorMapper } from '@sensor/mapper/sensor.mapper';
import { getSensorByProductId } from './utils/defaultInventories';
import { getSensorDetails } from '@sensor/utils/defaultSensors';

export interface IInventoryService {
  addInventory(inventory: CreateInventoryEntity): Promise<InventoryEntity>;

  getAllInventory(
    farmId: string,
    subCategoryName: string,
  ): Promise<InventoryEntity[]>;

  getInventory(id: string): Promise<InventoryEntity>;

  updateInventory(
    id: string,
    inventory: UpdateInventoryEntity,
  ): Promise<InventoryEntity>;

  deleteInventory(id: string): Promise<void>;

  updateInventoryQuantity(
    inventoryId: string,
    qty: number,
    userId: string,
  ): Promise<void>;

  getInventoryWithProduct(inventoryId: string): Promise<InventoryEntity>;

  getInventoryCost(farmId: string): Promise<InventoryRevenue>;
}
@Injectable()
export class InventoryService implements IInventoryService {
  constructor(
    private inventoryRepo: InventoryRepo,
    private s3Service: S3Service,
    private readonly configService: ConfigurationService,
    @Inject(forwardRef(() => FarmService))
    private farmService: FarmService,
    private readonly context: RequestContext,
    @Inject(forwardRef(() => SensorService))
    private sensorService: SensorService,
    private readonly sensorMapper: SensorMapper,
  ) {}

  async addInventory(
    inventory: CreateInventoryEntity,
  ): Promise<InventoryEntity> {
    const farm = await this.farmService.getFarm(inventory.farmId);
    if (!farm) {
      throw NotFoundHTTPException(
        `farm not found with id: ${inventory.farmId}`,
      );
    }

    const sensorCreated = getSensorByProductId(
      inventory.productId,
      this.configService.isProd(),
    );
    const sensorDetails = getSensorDetails(sensorCreated);

    if (sensorDetails) {
      await this.sensorService.create(
        this.sensorMapper.toSensorEntity({
          ...sensorDetails,
          deviceId: farm.device.deviceId,
        }),
      );
    }

    return await this.inventoryRepo.createInventory(inventory);
  }

  async getAllInventory(
    farmId: string,
    subCategoryName?: string,
  ): Promise<InventoryEntity[]> {
    return this.inventoryRepo.getAllInventory(farmId, subCategoryName);
  }

  async getInventory(id: string): Promise<InventoryEntity> {
    return this.inventoryRepo.getInventory(id);
  }

  async updateInventory(
    id: string,
    Inventory: UpdateInventoryEntity,
  ): Promise<InventoryEntity> {
    return this.inventoryRepo.updateInventory(id, Inventory);
  }

  async deleteInventory(id: string): Promise<void> {
    await this.inventoryRepo.deleteInventory(id);
  }

  async updateInventoryQuantity(
    inventoryId: string,
    qty: number,
    userId: string,
  ) {
    const inv = await this.getInventory(inventoryId);
    const updatedQty = inv.quantity - qty;
    const used = inv.used + qty;
    if (updatedQty >= 0) {
      await this.updateInventory(inventoryId, {
        quantity: updatedQty,
        used: used,
        updatedBy: userId,
        updatedDate: new Date(),
      });
    } else {
      throw BadRequestHTTPException(
        `quantity must be less than or equal to ${inv.quantity}`,
      );
    }
  }

  async getInventoryCost(farmId: string): Promise<InventoryRevenue> {
    return await this.inventoryRepo.getInventoryCost(farmId);
  }

  async getInventoryWithProduct(inventoryId: string): Promise<InventoryEntity> {
    const include = {
      product: true,
    };

    return await this.inventoryRepo.getInventory(inventoryId, include);
  }

  async getInventoryByProductId(productId: string): Promise<InventoryEntity> {
    return await this.inventoryRepo.getInventoryByProductId(productId);
  }

  async getInventoryByProductIds(
    productIds: string[],
  ): Promise<InventoryEntity[]> {
    return await this.inventoryRepo.getInventoryByProductIds(productIds);
  }

  async generateInvoiceUploadURLs(
    farmId: string,
    invoicePreSignedURLBody: InVoiceUploadReqDTO,
  ): Promise<UploadResponseDTO[]> {
    const farm = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException(`farm not found with id: ${farmId}`);
    }

    const inventory = await this.getInventory(
      invoicePreSignedURLBody.inventoryId,
    );
    if (!inventory) {
      throw NotFoundHTTPException(
        `inventory not found with id: ${invoicePreSignedURLBody.inventoryId}`,
      );
    }

    const organizationID = this.context.getOrganisationId();
    const userID = this.context.getOrganisationId();
    const uploadResponseDTOs: UploadResponseDTO[] = [];

    for (const invoiceFile of invoicePreSignedURLBody.files) {
      const ext = path.extname(invoiceFile.fileName);

      if (!isExtSupported(ext)) {
        throw BadRequestHTTPException(
          'one of the file extension is not supported, supported extensions are .jpeg, .jpg, .png, .pdf',
        );
      }
    }

    for (const invoiceFile of invoicePreSignedURLBody.files) {
      const uploadID = uuidv4();
      const ext = path.extname(invoiceFile.fileName);

      const metaData = {
        [Meta.UploadID]: uploadID,
        [Meta.OrganizationID]: organizationID,
        [Meta.UsrID]: userID,
        [Meta.Ext]: path.extname(invoiceFile.fileName),
        [Meta.SHA256]: invoiceFile.sha256,
        [Meta.UploadType]: invoiceFile.contentType,
        [Meta.OrigName]: invoiceFile.fileName,
        inventoryId: invoicePreSignedURLBody.inventoryId,
        [Meta.Size]: String(invoiceFile.size),
      };

      const awsPathPrefix = path.join(
        uploadInvoiceS3Path,
        organizationID,
        'inventory-invoices/',
        invoicePreSignedURLBody.inventoryId,
        uploadID,
      );
      const URL = await this.s3Service.getPresignedUploadURLWithMetaData(
        this.configService.s3().bucket,
        awsPathPrefix + ext,
        preSignedURLExpires,
        invoiceFile.contentType,
        metaData,
      );

      uploadResponseDTOs.push({
        fileName: invoiceFile.fileName,
        uploadId: uploadID,
        url: URL,
        expires: preSignedURLExpires,
        metadata: metaData,
      });
    }

    return uploadResponseDTOs;
  }

  async addFileDetailByInventoryId(file: File, inventoryID: string) {
    return await this.inventoryRepo.addFileToInventory(inventoryID, file);
  }

  async deleteInvoice(
    farmId: string,
    inventoryId: string,
    uploadId: string,
  ): Promise<void> {
    const farm = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException(`farm not found with id: ${farmId}`);
    }

    const inventory = await this.getInventory(inventoryId);
    if (!inventory) {
      throw NotFoundHTTPException(
        'inventory not found with id: ' + inventoryId,
      );
    }

    const awsPathPrefix = path.join(
      uploadInvoiceS3Path,
      this.context.getOrganisationId(),
      uploadId,
    );

    await this.s3Service.deleteObject(
      this.configService.s3().bucket,
      awsPathPrefix,
    );

    return await this.inventoryRepo.deleteInvoice(inventoryId, uploadId);
  }

  async getInvoice(
    farmId: string,
    inventoryId: string,
    uploadId: string,
  ): Promise<string> {
    const farm = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException(`farm not found with id: ${farmId}`);
    }

    const inventory = await this.getInventory(inventoryId);
    if (!inventory) {
      throw NotFoundHTTPException(
        'inventory not found with id: ' + inventoryId,
      );
    }

    let awsPathPrefix: string = '';
    let uploadIdFound: boolean = false;

    if (inventory.files.length > 0) {
      for (const file of inventory.files) {
        if (file.uploadId === uploadId) {
          uploadIdFound = true;
          awsPathPrefix = file.pathPrefix;
        }
      }
    }

    if (!uploadIdFound) {
      throw BadRequestHTTPException('invoice not found');
    }

    return await this.s3Service.getObjectURL(
      this.configService.s3().bucket,
      awsPathPrefix,
    );
  }
}

function isExtSupported(key: string) {
  return {
    '.jpg': true,
    '.jpeg': true,
    '.png': true,
    '.pdf': true,
  }[key];
}
