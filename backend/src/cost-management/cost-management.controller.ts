import { Controller, Get, HttpCode, HttpStatus, Param } from '@nestjs/common';
import { CostManagementService } from '@cost-management/cost-management.service';
import { RevenueAnalysisDTO } from '@cost-management/dto/revenue.analysis.dto';

@Controller('cost-management')
export class CostManagementController {
  constructor(private costManagementService: CostManagementService) {}

  @Get(':farmId')
  @HttpCode(HttpStatus.OK)
  async revenueAnalysis(
    @Param('farmId') farmId: string,
  ): Promise<RevenueAnalysisDTO> {
    return this.costManagementService.revenueAnalysis(farmId);
  }
}
