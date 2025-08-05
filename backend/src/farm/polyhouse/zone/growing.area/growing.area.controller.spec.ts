import { Test, TestingModule } from '@nestjs/testing';
import { GrowingAreaController } from './growing.area.controller';

describe('GrowingAreaController', () => {
  let controller: GrowingAreaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GrowingAreaController],
    }).compile();

    controller = module.get<GrowingAreaController>(GrowingAreaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
