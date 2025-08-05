import { Injectable } from '@nestjs/common';
import { NurseryRepository } from '@farm/repo/nursery.repo';
import { NurseryEntity, UpdateNurseryEntity } from '@farm/entity/farm.entity';

@Injectable()
export class NurseryService {
  constructor(private readonly nurseryRepo: NurseryRepository) {}

  async addNursery(
    farmId: string,
    polyhouseId: string,
    nursery: NurseryEntity,
  ): Promise<NurseryEntity> {
    return this.nurseryRepo.create(farmId, polyhouseId, nursery);
  }

  async updateNursery(
    farmId: string,
    polyhouseId: string,
    nurseryId: string,
    nursery: UpdateNurseryEntity,
  ): Promise<NurseryEntity> {
    return this.nurseryRepo.update(farmId, polyhouseId, nurseryId, nursery);
  }

  async getNurseries(
    farmId: string,
    polyhouseId: string,
  ): Promise<NurseryEntity[]> {
    return this.nurseryRepo.findAll(farmId, polyhouseId);
  }

  async getNursery(
    farmId: string,
    polyhouseId: string,
    nurseryId: string,
  ): Promise<NurseryEntity> {
    return this.nurseryRepo.findUnique(farmId, polyhouseId, nurseryId);
  }

  async deleteNursery(
    farmId: string,
    polyhouseId: string,
    nurseryId: string,
  ): Promise<void> {
    this.nurseryRepo.delete(farmId, polyhouseId, nurseryId);
  }
}
