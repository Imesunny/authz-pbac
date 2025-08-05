import { Injectable } from '@nestjs/common';
import { ReservoirRepository } from '@farm/repo/reservoir.repo';
import {
  ReservoirEntity,
  UpdateReservoirEntity,
} from '@farm/entity/farm.entity';

@Injectable()
export class ReservoirService {
  constructor(private readonly reservoirRepo: ReservoirRepository) {}

  async addReservoir(
    reservoir: ReservoirEntity,
    farmId: string,
  ): Promise<ReservoirEntity> {
    return this.reservoirRepo.create(reservoir, farmId);
  }

  async updateReservoir(
    farmId: string,
    reservoirId: string,
    reservoir: UpdateReservoirEntity,
  ): Promise<ReservoirEntity> {
    return this.reservoirRepo.update(farmId, reservoirId, reservoir);
  }

  async deleteReservoir(farmId: string, reservoirId: string) {
    this.reservoirRepo.delete(farmId, reservoirId);
  }

  async getAllReservoir(farmId: string): Promise<ReservoirEntity[]> {
    return this.reservoirRepo.findMany(farmId);
  }

  async getOneReservoir(
    farmId: string,
    reservoirId: string,
  ): Promise<ReservoirEntity> {
    return this.reservoirRepo.findUnique(farmId, reservoirId);
  }
}
