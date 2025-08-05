import { Test, TestingModule } from '@nestjs/testing';
import { PolyhouseController } from './polyhouse.controller';

describe('PolyhouseController', () => {
  let controller: PolyhouseController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PolyhouseController],
    }).compile();

    controller = module.get<PolyhouseController>(PolyhouseController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
