import { Test, TestingModule } from '@nestjs/testing';
import { CostManagementService } from '@cost-management/cost-management.service';
import { RevenueAnalysisDTO } from '@cost-management/dto/revenue.analysis.dto';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { InventoryService } from '@inventory/inventory.service';
import { InventoryRepo } from '@inventory/repo/inventory.repo';
import { InstanceService } from '@workflow/instance/instance.service';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import { InstanceRepo } from '@workflow/repo/instance.repo';
import { RequestContext } from '@shared/context/context.request';
import { ClsModule, ClsService } from 'nestjs-cls';
import { ContextModule } from '@shared/context/context.module';

describe('CostManagementService', () => {
  let service: CostManagementService;
  let context: RequestContext;
  let cls: ClsService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ClsModule, ContextModule],
      providers: [
        CostManagementService,
        PrismaService,
        PrismaRepository,
        InventoryService,
        InventoryRepo,
        InstanceService,
        PrismaQueryExecute,
        QueryBuilder,
        InstanceRepo,
        RequestContext,
      ],
    }).compile();

    service = module.get<CostManagementService>(CostManagementService);
    cls = module.get<ClsService>(ClsService);
    context = module.get<RequestContext>(RequestContext);
  });

  describe('Farm cost management', () => {
    it('GetFarmRevenueAnalysis', async () => {
      await cls.run(async () => {
        context.setOrganisationId('or50cc0bda');

        const revenue: RevenueAnalysisDTO = await service.revenueAnalysis();

        const expectedResult: RevenueAnalysisDTO = {
          inventoryCost: {
            total: expect.any(Number),
            max: expect.any(Number),
            min: expect.any(Number),
          },
          expectedHarvestRevenue: {
            total: expect.any(Number),
            max: expect.any(Number),
            min: expect.any(Number),
          },
          saleRevenue: {
            total: expect.any(Number),
            max: expect.any(Number),
            min: expect.any(Number),
          },
        };

        expect(revenue).toEqual(expectedResult);
      });
    }, 10000);
  });
});
