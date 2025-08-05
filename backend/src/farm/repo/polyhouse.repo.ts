import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaService } from '@database/prisma.service';
import {
  FarmEntity,
  PolyhouseEntity,
  UpdatePolyhouseEntity,
} from '@farm/entity/farm.entity';
import { BaseRepository } from '@shared/repo/base.repo';
import { FindOneQueryBuild } from '@database/prisma.find.builder';
import { PrismaQueryExecute } from '@database/prisma.query.execute';

export interface IPolyhouseRepository {
  create(
    polyhouses: PolyhouseEntity[],
    farmId: string,
  ): Promise<PolyhouseEntity[]>;

  update(
    farmId: string,
    polyhouseId: string,
    polyhouse: UpdatePolyhouseEntity,
  ): Promise<PolyhouseEntity>;

  delete(farmId: string, polyhouseId: string): Promise<void>;

  getPolyhouses(farmId: string): Promise<PolyhouseEntity[]>;

  findUnique(farmId: string, polyhouseId: string): Promise<PolyhouseEntity>;
}

@Injectable()
export class PolyhouseRepository
  extends BaseRepository<FarmEntity>
  implements IPolyhouseRepository
{
  constructor(
    public readonly prisma: PrismaService,
    public readonly prismaRepo: PrismaRepository,
    public queryFind: PrismaQueryExecute,
    private findOneQuery: FindOneQueryBuild,
  ) {
    super(queryFind, prisma.farm);
  }

  async create(
    polyhouses: PolyhouseEntity[],
    farmId: string,
  ): Promise<PolyhouseEntity[]> {
    // await this.prismaRepo.update(
    //   this.prisma.farm,
    //   { farmId },
    //   {
    //     polyhouses: {
    //       connect: [],
    //       create: {
    //         data: polyhouses.map((pl) => pl),
    //       },
    //     },
    //   },
    // );
    const farm: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      { farmId },
    );

    const data = [...farm.polyhouses, ...polyhouses];

    const updatedFarm: FarmEntity = await this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      { polyhouses: data },
    );
    const polyMap = new Map();
    polyhouses.map((pl) => polyMap.set(pl.polyhouseId, 1));
    const returnData: PolyhouseEntity[] = [];
    updatedFarm.polyhouses.map((poly) => {
      if (poly && polyMap.has(poly.polyhouseId)) {
        returnData.push(poly as PolyhouseEntity);
      }
    });
    return returnData;
  }

  async update(
    farmId: string,
    polyhouseId: string,
    polyhouse: UpdatePolyhouseEntity,
  ): Promise<PolyhouseEntity> {
    const farm: FarmEntity = await this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      {
        polyhouses: {
          updateMany: {
            where: { polyhouseId },
            data: polyhouse,
          },
        },
      },
    );

    return farm.polyhouses.find(
      (poly) => poly.polyhouseId === polyhouseId,
    ) as PolyhouseEntity;
  }

  async delete(farmId: string, polyhouseId: string): Promise<void> {
    this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      {
        polyhouses: {
          deleteMany: {
            where: { polyhouseId },
          },
        },
      },
    );
  }

  async getPolyhouses(farmId: string) {
    const farms: FarmEntity = await this.findOne(
      this.findOneQuery.Where({ farmId }),
    );

    return farms?.polyhouses;
  }

  async findUnique(
    farmId: string,
    polyhouseId: string,
  ): Promise<PolyhouseEntity> {
    const farm: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      { farmId },
    );

    return farm.polyhouses.find(
      (res) => res.polyhouseId === polyhouseId,
    ) as PolyhouseEntity;
  }
}
