import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { SaleOrderService } from '@sale/sale.service';
import { SaleOrderMapper } from '@sale/mapper/sale.mapper';
import {
  CreateSaleOrderDTO,
  SaleDTO,
  SaleAggregateDTO,
  UpdateSaleDTO,
  UpdateSaleInvoiceDTO,
  CreateSaleInvoiceDTO,
} from '@sale/dto/sale.dto';
import {
  SaleInvoiceAggregateEntity,
  SaleInvoiceEntity,
} from '@sale/entity/sale.entity';

@Controller('/farms/:farmId/sales')
export class SaleOrderController {
  constructor(
    private saleOrderService: SaleOrderService,
    private saleOrderMapper: SaleOrderMapper,
  ) {}

  @Get('invoice')
  @HttpCode(HttpStatus.OK)
  async getSaleInvoices(@Param('farmId') farmId: string) {
    const invoices = await this.saleOrderService.getFarmSaleOrderInvoices(
      farmId,
    );

    return SaleOrderMapper.toSaleInvoiceDTOs(invoices);
  }

  @Get('/invoice/:saleId')
  @HttpCode(HttpStatus.OK)
  async getSaleInvoice(
    @Param('saleId') saleId: string,
    @Param('farmId') farmId: string,
  ): Promise<any> {
    const invoiceAggEntity: SaleInvoiceAggregateEntity =
      await this.saleOrderService.getFarmSaleOrderInvoice(farmId, saleId);

    return this.saleOrderMapper.toInvoiceAggEntitytoDTO(invoiceAggEntity);
  }

  @Patch('/invoice/:saleId')
  @HttpCode(HttpStatus.OK)
  async updateSaleInvoice(
    @Param('saleId') saleId: string,
    @Param('farmId') farmId: string,
    @Body() dto: UpdateSaleInvoiceDTO,
  ) {
    const updateInvoice = await this.saleOrderService.updateSaleInvoice(
      farmId,
      saleId,
      this.saleOrderMapper.toUpdateSaleInvoice(dto),
    );

    const invoice = await this.saleOrderService.getFarmSaleOrderInvoice(
      farmId,
      saleId,
    );

    return this.saleOrderMapper.toInvoiceAggEntitytoDTO(invoice);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async creteSale(
    @Body() saleOrderDTO: CreateSaleOrderDTO,
    @Param('farmId') farmId: string,
  ) {
    const crateSaleOrderEntity = this.saleOrderMapper.createSaleDTOtoEntity(
      farmId,
      saleOrderDTO,
    );
    const saleOrderEntity = await this.saleOrderService.createSaleOrder(
      crateSaleOrderEntity,
    );

    return this.saleOrderMapper.saleOrderEntityToDTO(saleOrderEntity);
  }

  @Get('convert/:saleId')
  @HttpCode(HttpStatus.OK)
  async convertSale(
    @Param('saleId') saleId: string,
    @Param('farmId') farmId: string,
  ) {
    return this.saleOrderService.convertSale(farmId, saleId);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getSales(@Param('farmId') farmId: string): Promise<SaleAggregateDTO[]> {
    const saleEntities = await this.saleOrderService.getFarmSaleOrders(farmId);

    return this.saleOrderMapper.SaleAggregateEntitiesToDTOs(saleEntities);
  }

  @Get(':saleId')
  @HttpCode(HttpStatus.OK)
  async getSale(
    @Param('saleId') saleId: string,
    @Param('farmId') farmId: string,
  ): Promise<SaleDTO> {
    const saleEntities = await this.saleOrderService.getFarmSaleOrder(
      farmId,
      saleId,
    );

    return this.saleOrderMapper.saleOrderEntityToDTO(saleEntities);
  }

  @Patch(':saleId')
  @HttpCode(HttpStatus.OK)
  async updateSale(
    @Param('saleId') saleId: string,
    @Param('farmId') farmId: string,
    @Body() updateSaleDTO: UpdateSaleDTO,
  ) {
    const sale = await this.saleOrderService.updateFarmSaleOrder(
      farmId,
      saleId,
      updateSaleDTO,
    );

    return this.saleOrderMapper.SaleAggregateEntityToDTO(sale);
  }

  @Delete(':saleId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteSale(
    @Param('saleId') saleId: string,
    @Param('farmId') farmId: string,
  ): Promise<void> {
    return await this.saleOrderService.deleteFarmSaleOrder(farmId, saleId);
  }
}
