/* eslint-disable @typescript-eslint/ban-types */
export class RevenueAnalysisDTO {
  inventoryCost: InventoryRevenue;
  expectedHarvestRevenue: HarvestRevenue;
  saleRevenue: SaleRevenue;
}

export class InventoryRevenue {
  total: Number;
}

export class HarvestRevenue {
  total: Number;
}

export class SaleRevenue {
  total: Number;
}
