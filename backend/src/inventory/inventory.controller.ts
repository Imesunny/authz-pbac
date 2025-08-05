import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { InventoryService } from '@inventory/inventory.service';
import {
  CreateInventoryDTO,
  InventoryResponseDto,
  InVoiceUploadReqDTO,
  UpdateInventoryDto,
  UploadResponseDTO,
} from '@inventory/dto/inventory.dto';
import { InventoryMapper } from '@inventory/mapper/inventory.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { BadRequestHTTPException } from '@error/error';
import { isValidMongoID } from '@database/mng-utils';
import { LoggerService } from '@shared/logger/logger';

@Controller('inventories')
export class InventoryController {
  private readonly logger = new LoggerService(InventoryController.name);
  constructor(
    private readonly inventoryService: InventoryService,
    private readonly inventoryMapper: InventoryMapper,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addInventory(
    @Body() inventory: CreateInventoryDTO,
  ): Promise<InventoryResponseDto> {
    const inventoryEntity = await this.inventoryService.addInventory(
      this.inventoryMapper.toCreateInventory(inventory),
    );

    return InventoryMapper.toInventoryResponse(inventoryEntity);
  }

  @Get(':farmId')
  @HttpCode(HttpStatus.OK)
  async getAllInventory(
    @Param('farmId') farmId: string,
    @Query('subCategoryName') subCategoryName: string,
  ): Promise<InventoryResponseDto[]> {
    const inventory = await this.inventoryService.getAllInventory(
      farmId,
      subCategoryName,
    );

    return inventory.map((item) => InventoryMapper.toInventoryResponse(item));
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async updateInventory(
    @Param('id') id: string,
    @Body() reqBody: UpdateInventoryDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<InventoryResponseDto> {
    const inventory = await this.inventoryService.updateInventory(
      id,
      InventoryMapper.toUpdateInventoryEntity(reqBody, currentUser.idUser),
    );

    return InventoryMapper.toInventoryResponse(inventory);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteInventory(@Param('id') id: string): Promise<void> {
    if (!isValidMongoID(id)) {
      throw BadRequestHTTPException('provided inventory id is not valid');
    }

    try {
      return this.inventoryService.deleteInventory(id);
    } catch (error) {
      this.logger.Log('error occurred during deleting record, error: ', error);

      throw error;
    }
  }

  @Put('/farms/:farmId')
  @HttpCode(HttpStatus.OK)
  async generateInvoiceURLs(
    @Param('farmId') farmId: string,
    @Body() invoicePreSignedURLBody: InVoiceUploadReqDTO,
  ): Promise<UploadResponseDTO[]> {
    return this.inventoryService.generateInvoiceUploadURLs(
      farmId,
      invoicePreSignedURLBody,
    );
  }

  @Delete(':id/farms/:farmId/invoices/:uploadId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteInvoice(
    @Param('farmId') farmId: string,
    @Param('uploadId') uploadId: string,
    @Param('id') inventoryId: string,
  ): Promise<void> {
    return this.inventoryService.deleteInvoice(farmId, inventoryId, uploadId);
  }

  @Get(':id/farms/:farmId/invoices/:uploadId')
  @HttpCode(HttpStatus.OK)
  async getInvoice(
    @Param('farmId') farmId: string,
    @Param('uploadId') uploadId: string,
    @Param('id') inventoryId: string,
  ) {
    const signedURL = await this.inventoryService.getInvoice(
      farmId,
      inventoryId,
      uploadId,
    );

    return {
      signedUrl: signedURL,
    };
  }
}
