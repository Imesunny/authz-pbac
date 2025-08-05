import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaService } from '@database/prisma.service';
import {
  FarmEntity,
  ReservoirEntity,
  UpdateReservoirEntity,
} from '@farm/entity/farm.entity';

@Injectable()
export class ReservoirRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaRepo: PrismaRepository,
  ) {}

  async create(
    reservoir: ReservoirEntity,
    farmId: string,
  ): Promise<ReservoirEntity> {
    const farm: FarmEntity = await this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      { reservoirs: { push: reservoir } },
    );

    return farm.reservoirs.find(
      (obj: ReservoirEntity) => reservoir.reservoirId === obj.reservoirId,
    ) as ReservoirEntity;
  }

  async update(
    farmId: string,
    reservoirId: string,
    reservoir: UpdateReservoirEntity,
  ): Promise<ReservoirEntity> {
    const farm: FarmEntity = await this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      {
        reservoirs: {
          updateMany: {
            where: {
              reservoirId,
            },
            data: reservoir,
          },
        },
      },
    );

    return farm.reservoirs.find(
      (obj: ReservoirEntity) => reservoirId === obj.reservoirId,
    ) as ReservoirEntity;
  }

  async delete(farmId: string, reservoirId: string): Promise<void> {
    this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      {
        reservoirs: {
          deleteMany: {
            where: { reservoirId },
          },
        },
      },
    );
  }

  async findMany(farmId: string): Promise<ReservoirEntity[]> {
    const farm: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      { farmId },
    );

    return farm.reservoirs;
  }

  async findUnique(
    farmId: string,
    reservoirId: string,
  ): Promise<ReservoirEntity> {
    const farm: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      { farmId },
    );

    return farm.reservoirs.find(
      (res) => res.reservoirId === reservoirId,
    ) as ReservoirEntity;
  }
}
