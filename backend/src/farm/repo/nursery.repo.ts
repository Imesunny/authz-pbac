import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaService } from '@database/prisma.service';

import {
  NurseryEntity,
  FarmEntity,
  UpdateNurseryEntity,
  PolyhouseEntity,
} from '@farm/entity/farm.entity';

@Injectable()
export class NurseryRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaRepo: PrismaRepository,
  ) {}

  async create(
    farmId: string,
    polyhouseId: string,
    nursery: NurseryEntity,
  ): Promise<NurseryEntity> {
    const farm: FarmEntity = await this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      {
        polyhouses: {
          updateMany: {
            where: { polyhouseId },
            data: {
              nurseries: {
                push: nursery,
              },
            },
          },
        },
      },
    );

    const polyhouse = farm.polyhouses.find(
      (pl) => pl.polyhouseId === polyhouseId,
    ) as PolyhouseEntity;

    return polyhouse.nurseries.find(
      (ob) => ob.nurseryId === nursery.nurseryId,
    ) as NurseryEntity;
  }

  async update(
    farmId: string,
    polyhouseId: string,
    nurseryId: string,
    nursery: UpdateNurseryEntity,
  ): Promise<NurseryEntity> {
    const farm: FarmEntity = await this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      {
        polyhouses: {
          updateMany: {
            where: { polyhouseId },
            data: {
              nurseries: {
                updateMany: {
                  where: { nurseryId },
                  data: nursery,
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

    return polyhouse.nurseries.find(
      (ob) => ob.nurseryId === nurseryId,
    ) as NurseryEntity;
  }

  async findAll(farmId: string, polyhouseId: string): Promise<NurseryEntity[]> {
    const farm: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      { farmId },
    );
    const polyhouse = farm.polyhouses.find(
      (res) => res.polyhouseId === polyhouseId,
    ) as PolyhouseEntity;

    return polyhouse.nurseries;
  }

  async findUnique(
    farmId: string,
    polyhouseId: string,
    nurseryId: string,
  ): Promise<NurseryEntity> {
    const farm: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      { farmId },
    );
    const polyhouse = farm.polyhouses.find(
      (res) => res.polyhouseId === polyhouseId,
    ) as PolyhouseEntity;

    return polyhouse.nurseries.find(
      (ob) => ob.nurseryId === nurseryId,
    ) as NurseryEntity;
  }

  async delete(
    farmId: string,
    polyhouseId: string,
    nurseryId: string,
  ): Promise<void> {
    this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      {
        polyhouses: {
          updateMany: {
            where: { polyhouseId },
            data: {
              nurseries: {
                deleteMany: { where: { nurseryId } },
              },
            },
          },
        },
      },
    );
  }
}
