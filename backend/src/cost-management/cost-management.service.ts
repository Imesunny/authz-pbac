import { Injectable } from '@nestjs/common';
import { RevenueAnalysisDTO } from '@cost-management/dto/revenue.analysis.dto';
import { InventoryService } from '@inventory/inventory.service';
import { InstanceService } from '@workflow/instance/instance.service';
import { FarmService } from '@farm/farm.service';
import { NotFoundHTTPException } from '@error/error';
import { SaleOrderInvoiceRepo } from '@sale/repo/sale.invoice.service';

export interface ICostManagementService {
  revenueAnalysis(farmId: string): Promise<RevenueAnalysisDTO>;
}

@Injectable()
export class CostManagementService implements ICostManagementService {
  constructor(
    private inventoryService: InventoryService,
    private instanceService: InstanceService,
    private farmService: FarmService,
    private saleInvoiceRepo: SaleOrderInvoiceRepo,
  ) {}
  async revenueAnalysis(farmId: string): Promise<RevenueAnalysisDTO> {
    const farm = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException('farm not found with id: ' + farmId);
    }

    const inventoryRevenue = await this.inventoryService.getInventoryCost(
      farmId,
    );
    const expectedHarvestRevenue =
      await this.instanceService.getHarvestBatchExpectedRevenue(farmId);

    let saleTotalRev: number = 0;
    const saleRevenue: { _id: string; total: number }[] =
      await this.saleInvoiceRepo.saleRevenueFromInvoice(farmId);

    if (saleRevenue.length > 0) {
      saleTotalRev = saleRevenue[0].total;
    }

    return {
      inventoryCost: inventoryRevenue,
      expectedHarvestRevenue: expectedHarvestRevenue,
      saleRevenue: {
        total: saleTotalRev,
      },
    };
  }
}
