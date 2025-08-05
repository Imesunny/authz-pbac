import { Injectable } from '@nestjs/common';
import { ZoneRepository } from '@farm/repo/zone.repo';
import { ZoneEntity, UpdateZoneEntity } from '@farm/entity/farm.entity';

@Injectable()
export class ZoneService {
  constructor(private readonly zoneRepo: ZoneRepository) {}

  async addZone(
    farmId: string,
    polyhouseId: string,
    zone: ZoneEntity,
  ): Promise<ZoneEntity> {
    return this.zoneRepo.create(farmId, polyhouseId, zone);
  }

  async updateZone(
    farmId: string,
    polyhouseId: string,
    zoneId: string,
    zone: UpdateZoneEntity,
  ): Promise<ZoneEntity> {
    return this.zoneRepo.update(farmId, polyhouseId, zoneId, zone);
  }

  async getZones(farmId: string, polyhouseId: string): Promise<ZoneEntity[]> {
    return this.zoneRepo.findAll(farmId, polyhouseId);
  }

  async getZone(
    farmId: string,
    polyhouseId: string,
    zoneId: string,
  ): Promise<ZoneEntity> {
    return this.zoneRepo.findUnique(farmId, polyhouseId, zoneId);
  }

  async deleteZone(
    farmId: string,
    polyhouseId: string,
    zoneId: string,
  ): Promise<void> {
    this.zoneRepo.delete(farmId, polyhouseId, zoneId);
  }
}
