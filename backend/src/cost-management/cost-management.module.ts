import { Module } from '@nestjs/common';
import { CostManagementController } from '@cost-management/cost-management.controller';
import { HttpModule } from '@nestjs/axios';
import { AlertModule } from 'rule/alert-config.module';
import { CostManagementService } from './cost-management.service';
import { InventoryModule } from '@inventory/inventory.module';
import { WorkflowModule } from '@workflow/workflow.module';
import { FarmModule } from '@farm/farm.module';
import { SaleModule } from '@sale/sale.module';

@Module({
  imports: [
    HttpModule,
    AlertModule,
    InventoryModule,
    WorkflowModule,
    FarmModule,
    SaleModule,
  ],
  controllers: [CostManagementController],
  providers: [CostManagementService],
  exports: [CostManagementService],
})
export class CostManagementModule {}
