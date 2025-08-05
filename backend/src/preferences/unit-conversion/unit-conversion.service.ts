import { Injectable, NotFoundException } from '@nestjs/common';
import { UnitConversionRepo } from './repo/unit-conversion.repo';
import {
  CreateUnitConversionDto,
  UpdateUnitConversionDto,
} from './dto/unit-conversion.dto';
import { UnitConversionEntity } from './entity/unit-conversion.entity';
import { evaluate } from 'mathjs';

@Injectable()
export class UnitConversionService {
  constructor(private readonly unitConversionRepo: UnitConversionRepo) {}

  async create(
    createDto: CreateUnitConversionDto,
  ): Promise<UnitConversionEntity> {
    return this.unitConversionRepo.create(createDto);
  }

  async findAll(): Promise<UnitConversionEntity[]> {
    return this.unitConversionRepo.findAll();
  }

  async findOne(id: string): Promise<UnitConversionEntity> {
    const conversion = await this.unitConversionRepo.findOneUnitConversion(id);
    if (!conversion) {
      throw new NotFoundException(`Unit conversion with ID ${id} not found`);
    }
    return conversion;
  }

  async update(
    id: string,
    updateDto: UpdateUnitConversionDto,
  ): Promise<UnitConversionEntity | null> {
    const entity = await this.findOne(id); // Verify existence
    if (!entity) {
      throw new NotFoundException(`S{id} is not found`);
    }
    return this.unitConversionRepo.update(id, updateDto);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id); // Verify existence
    await this.unitConversionRepo.delete(id);
  }

  async convert(id: string, value: number): Promise<number> {
    const conversion = await this.findOne(id);
    const formula = conversion.formula.replace('value', value.toString());
    return evaluate(formula);
  }

  async findByFromTo(
    from: string,
    to: string,
  ): Promise<UnitConversionEntity | null> {
    return this.unitConversionRepo.findByFromTo(from, to);
  }

  async findAllByFromUnit(from: string): Promise<UnitConversionEntity[]> {
    return this.unitConversionRepo.findAllByFromUnit(from);
  }
}
