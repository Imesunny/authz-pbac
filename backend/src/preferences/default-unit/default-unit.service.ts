import { Injectable } from '@nestjs/common';
import { DefaultUnitRepo } from './repo/default-unit.repo';
import { DefaultUnitEntity } from './entity/default-unit.entity';
import { CreateDefaultUnitDto } from './dto/default-unit.dto';

@Injectable()
export class DefaultUnitService {
  constructor(private readonly defaultUnitRepo: DefaultUnitRepo) {}

  async findAll(): Promise<DefaultUnitEntity[]> {
    return this.defaultUnitRepo.findAll();
  }

  async create(createDto: CreateDefaultUnitDto) {
    return this.defaultUnitRepo.create(createDto);
  }

  async findByParameterId(parameterId: string): Promise<DefaultUnitEntity> {
    return this.defaultUnitRepo.findByParameterId(parameterId);
  }
}
