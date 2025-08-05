import { Test, TestingModule } from '@nestjs/testing';
import { GrowingAreaService } from './growing.area.service';

describe('GrowingAreaService', () => {
  let service: GrowingAreaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GrowingAreaService],
    }).compile();

    service = module.get<GrowingAreaService>(GrowingAreaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
