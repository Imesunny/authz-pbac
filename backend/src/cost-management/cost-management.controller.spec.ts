import { Test, TestingModule } from '@nestjs/testing';
import { CostManagementController } from './cost-management.controller';

describe('CostManagementController', () => {
  let controller: CostManagementController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CostManagementController],
    }).compile();

    controller = module.get<CostManagementController>(CostManagementController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
