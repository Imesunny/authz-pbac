import { Injectable } from '@nestjs/common';
import { S3Service } from '@shared/aws/s3.service';
import { OnEvent } from '@nestjs/event-emitter';
import { S3Event } from '@shared/dto/s3';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { InventoryService } from './inventory.service';
import { File } from '@shared/dto/s3';
import Meta from '@shared/aws/const';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class InventoryEvent {
  private readonly logger = new LoggerService(InventoryEvent.name);
  constructor(
    private s3Service: S3Service,
    private readonly configService: ConfigurationService,
    private inventoryService: InventoryService,
  ) {}

  @OnEvent('INVOICE_UPLOADED')
  async S3InvoiceUploadEvent(event: S3Event) {
    try {
      const pathPrefix = event.s3.object.key;
      const object = await this.s3Service.getObject(
        this.configService.s3().bucket,
        pathPrefix,
      );

      if (object.Metadata) {
        const inventoryID = object.Metadata['inventoryid'];

        const file: File = {
          fileName: object.Metadata[Meta.OrigName],
          sha256: object.Metadata[Meta.SHA256],
          size: Number(object.Metadata[Meta.Size]),
          uploadId: object.Metadata[Meta.UploadID],
          pathPrefix: pathPrefix,
        };

        await this.inventoryService.addFileDetailByInventoryId(
          file,
          inventoryID,
        );
      }
    } catch (error) {
      this.logger.Log('error during saving inventory invoice: ', error);
      throw new Error('error occurred during saving invoice file details');
    }
  }
}
