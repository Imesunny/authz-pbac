import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaService } from '@database/prisma.service';
import {
  ZoneEntity,
  FarmEntity,
  UpdateZoneEntity,
  PolyhouseEntity,
} from '@farm/entity/farm.entity';

@Injectable()
export class ZoneRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaRepo: PrismaRepository,
  ) {}

  async create(
    farmId: string,
    polyhouseId: string,
    zone: ZoneEntity,
  ): Promise<ZoneEntity> {
    const farm: FarmEntity = await this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      {
        polyhouses: {
          updateMany: {
            where: { polyhouseId },
            data: {
              zones: {
                push: zone,
              },
            },
          },
        },
      },
    );

    const polyhouse = farm.polyhouses.find(
      (pl) => pl.polyhouseId === polyhouseId,
    ) as PolyhouseEntity;

    return polyhouse.zones.find(
      (ob) => ob.zoneId === zone.zoneId,
    ) as ZoneEntity;
  }

  async update(
    farmId: string,
    polyhouseId: string,
    zoneId: string,
    zone: UpdateZoneEntity,
  ): Promise<ZoneEntity> {
    const farm: FarmEntity = await this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      {
        polyhouses: {
          updateMany: {
            where: { polyhouseId },
            data: {
              zones: {
                updateMany: {
                  where: { zoneId },
                  data: zone,
                },
              },
            },
          },
        },
      },
    );

    const polyhouse = farm.polyhouses.find(
      (pl) => pl.polyhouseId === polyhouseId,
    ) as PolyhouseEntity;

    return polyhouse.zones.find((ob) => ob.zoneId === zoneId) as ZoneEntity;
  }

  async findAll(farmId: string, polyhouseId: string): Promise<ZoneEntity[]> {
    const farm: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      { farmId },
    );
    const polyhouse = farm.polyhouses.find(
      (res) => res.polyhouseId === polyhouseId,
    ) as PolyhouseEntity;

    return polyhouse.zones;
  }

  async findUnique(
    farmId: string,
    polyhouseId: string,
    zoneId: string,
  ): Promise<ZoneEntity> {
    const farm: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      { farmId },
    );
    const polyhouse = farm.polyhouses.find(
      (res) => res.polyhouseId === polyhouseId,
    ) as PolyhouseEntity;

    return polyhouse.zones.find((zone) => zone.zoneId === zoneId) as ZoneEntity;
  }

  async delete(
    farmId: string,
    polyhouseId: string,
    zoneId: string,
  ): Promise<void> {
    this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      {
        polyhouses: {
          updateMany: {
            where: { polyhouseId },
            data: {
              zones: {
                deleteMany: { where: { zoneId } },
              },
            },
          },
        },
      },
    );
  }
}
