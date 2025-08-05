import { Test, TestingModule } from '@nestjs/testing';
import { PolyhouseService } from './polyhouse.service';

describe('PolyhouseService', () => {
  let service: PolyhouseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PolyhouseService],
    }).compile();

    service = module.get<PolyhouseService>(PolyhouseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
