import { Module } from '@nestjs/common';
import { SaleOrderController } from '@sale/sale-order.controller';
import { HttpModule } from '@nestjs/axios';
import { SaleOrderService } from './sale.service';
import { SaleOrderRepository } from './repo/sale.repo';
import { SaleOrderMapper } from './mapper/sale.mapper';
import { CustomerModule } from './customer/customer.module';
import { InventoryModule } from '@inventory/inventory.module';
import { FarmModule } from '@farm/farm.module';
import { SaleOrderInvoiceRepo } from '@sale/repo/sale.invoice.service';
import { ProductModule } from '@product/product.module';

@Module({
  imports: [
    HttpModule,
    CustomerModule,
    InventoryModule,
    FarmModule,
    ProductModule,
  ],
  controllers: [SaleOrderController],
  providers: [
    SaleOrderService,
    SaleOrderRepository,
    SaleOrderMapper,
    SaleOrderInvoiceRepo,
  ],
  exports: [
    SaleOrderService,
    SaleOrderRepository,
    SaleOrderMapper,
    SaleOrderInvoiceRepo,
  ],
})
export class SaleModule {}
