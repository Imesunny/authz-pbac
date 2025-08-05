import { Test, TestingModule } from '@nestjs/testing';
import { GerminationController } from './germination.controller';

describe('GerminationController', () => {
  let controller: GerminationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GerminationController],
    }).compile();

    controller = module.get<GerminationController>(GerminationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
