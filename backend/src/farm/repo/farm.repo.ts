import { Injectable } from '@nestjs/common';
import {
  FarmEntity,
  CreateFarmEntity,
  UpdateFarmEntity,
} from '@farm/entity/farm.entity';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { BaseRepository } from '@shared/repo/base.repo';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';

@Injectable()
export class FarmRepo extends BaseRepository<FarmEntity> {
  constructor(
    private prisma: PrismaService,
    public prismaQuery: PrismaQueryExecute,
    private prismaRepo: PrismaRepository,
    private queryBuild: QueryBuilder,
  ) {
    super(prismaQuery, prisma.farm);
  }

  async addFarm(farm: CreateFarmEntity): Promise<FarmEntity> {
    return this.prismaRepo.insertOne(this.prisma.farm, farm);
  }

  async assignV2DeviceToFarm(
    deviceId: string,
    farmId: string,
  ): Promise<FarmEntity> {
    return this.updateOne(
      this.queryBuild
        .UpdateOneBuilder()
        .Where({ farmId })
        .Data({ deviceIds: { push: deviceId } }),
    );
  }

  async getAllFarm(organisationId: string): Promise<FarmEntity[]> {
    // return this.prismaRepo.findByCondition(this.prisma.farm, {
    //   organisationId,
    // });
    return this.findMany(
      this.queryBuild
        .FindBuilder()
        .Where({ organisationId })
        .OrderBy({ createdDate: 'desc' }),
      // .Include({
      //   devices: {
      //     select: {
      //       id: true,
      //       deviceName: true,
      //       description: true,
      //       devEUI: true,
      //       version: true,
      //       farmId: true,
      //       organisationId: true,
      //       manufacturedDate: true,
      //       installedDate: true,
      //       skus: true,
      //       status: true,
      //       type: true,
      //       createdAt: true,
      //       updatedAt: true,
      //     },
      //   },
      // }),
    );
  }

  async getFarmsWithDevice(): Promise<FarmEntity[]> {
    return this.findMany(
      this.queryBuild.FindBuilder().Where({ device: { some: {} } }),
    );
  }

  async getFarm(farmId: string): Promise<FarmEntity> {
    return await this.findOne(
      this.queryBuild.FindOneBuilder().Where({ farmId }),
    );
  }

  async getFarmWithoutTenant(farmId: string): Promise<FarmEntity> {
    return await this.findOne(
      this.queryBuild.FindOneBuilder().Where({ farmId }).WithTenant(false),
    );
  }

  async getFarmByDeviceId(deviceId: string): Promise<FarmEntity> {
    return this.findOne(
      this.queryBuild.FindOneBuilder().Where({
        device: {
          is: {
            deviceId: deviceId,
          },
        },
      }),
    );
  }
  async getFarmByDeviceIdWithoutTenant(deviceId: string): Promise<FarmEntity> {
    return this.findOne(
      this.queryBuild
        .FindOneBuilder()
        .Where({
          device: {
            is: {
              deviceId: deviceId,
            },
          },
        })
        .WithTenant(false),
    );
  }

  async updateFarm(
    farmId: string,
    farm: UpdateFarmEntity,
  ): Promise<FarmEntity> {
    return this.prismaRepo.update(this.prisma.farm, { farmId }, farm);
  }

  async deleteFarm(farmId: string): Promise<void> {
    this.prismaRepo.deleteOne(this.prisma.farm, farmId);
  }

  async getFarmByPolyhouseId(polyhouseId: string): Promise<FarmEntity> {
    try {
      return await this.findOne(
        this.queryBuild.FindOneBuilder().Where({
          polyhouses: {
            some: {
              polyhouseId: polyhouseId,
            },
          },
        }),
      );
    } catch (error) {
      throw error;
    }
  }
}
