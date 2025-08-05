import { Injectable } from '@nestjs/common';
import { PolyhouseRepository } from '@farm/repo/polyhouse.repo';
import {
  PolyhouseEntity,
  UpdatePolyhouseEntity,
} from '@farm/entity/farm.entity';
interface IPolyhouseService {
  addPolyhouse(
    polyhouse: PolyhouseEntity[],
    farmId: string,
  ): Promise<PolyhouseEntity[]>;

  updatePolyhouse(
    farmId: string,
    polyhouseId: string,
    polyhouse: UpdatePolyhouseEntity,
  ): Promise<PolyhouseEntity>;

  deletePolyhouse(farmId: string, polyhouseId: string): Promise<void>;

  getAllPolyhouses(farmId: string): Promise<PolyhouseEntity[]>;

  getPolyhouse(farmId: string, polyhouseId: string): Promise<PolyhouseEntity>;
}

@Injectable()
export class PolyhouseService implements IPolyhouseService {
  constructor(private readonly polyhouseRepo: PolyhouseRepository) {}

  async addPolyhouse(
    polyhouse: PolyhouseEntity[],
    farmId: string,
  ): Promise<PolyhouseEntity[]> {
    return this.polyhouseRepo.create(polyhouse, farmId);
  }

  async updatePolyhouse(
    farmId: string,
    polyhouseId: string,
    polyhouse: UpdatePolyhouseEntity,
  ): Promise<PolyhouseEntity> {
    return this.polyhouseRepo.update(farmId, polyhouseId, polyhouse);
  }

  async deletePolyhouse(farmId: string, polyhouseId: string): Promise<void> {
    this.polyhouseRepo.delete(farmId, polyhouseId);
  }

  async getAllPolyhouses(farmId: string): Promise<PolyhouseEntity[]> {
    return this.polyhouseRepo.getPolyhouses(farmId);
  }

  async getPolyhouse(
    farmId: string,
    polyhouseId: string,
  ): Promise<PolyhouseEntity> {
    return this.polyhouseRepo.findUnique(farmId, polyhouseId);
  }
}
