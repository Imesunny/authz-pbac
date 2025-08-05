import { Test, TestingModule } from '@nestjs/testing';
import { GerminationService } from './germination.service';

describe('GerminationService', () => {
  let service: GerminationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GerminationService],
    }).compile();

    service = module.get<GerminationService>(GerminationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
