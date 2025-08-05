import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaService } from '@database/prisma.service';
import {
  FarmEntity,
  DeviceEntity,
  CreateDeviceEntity,
  UpdateDeviceEntity,
} from '@farm/entity/farm.entity';

@Injectable()
export class Deviceepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaRepo: PrismaRepository,
  ) {}

  async create(
    farmId: string,
    device: CreateDeviceEntity,
  ): Promise<DeviceEntity> {
    const farm: FarmEntity = await this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      { device },
    );

    return farm.device;
  }

  async update(
    farmId: string,
    device: UpdateDeviceEntity,
  ): Promise<DeviceEntity> {
    // const farm: FarmEntity = await this.prismaRepo.update(
    //   this.prisma.farm,
    //   { farmId },
    //   {
    //     device: {
    //       update: {
    //         where: {
    //           deviceId: 'dvaaf3da5c',
    //         },
    //         data: device,
    //       },
    //     },
    //   },
    // );
    // await this.prisma.$runCommandRaw({
    //   update: 'Farm',
    //   updates: [
    //     {
    //       q: { farmId: farmId },
    //       u: [
    //         {
    //           $set: { ...device },
    //         },
    //       ],
    //       multi: false,
    //     },
    //   ],
    // });

    return device as DeviceEntity;
  }

  async delete(farmId: string): Promise<void> {
    await this.prismaRepo.update(
      this.prisma.farm,
      { farmId },
      { device: null },
    );
  }

  async findOne(farmId: string): Promise<DeviceEntity> {
    const farm: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      { farmId },
      { device: true },
    );

    return farm.device;
  }

  async findCustomerDevices(organisationId: string): Promise<DeviceEntity[]> {
    return this.prismaRepo.findMany(
      this.prisma.farm,
      { organisationId },
      { device: true },
    );
  }

  async fetchAllDevices(): Promise<DeviceEntity[]> {
    const farms: FarmEntity[] = await this.prismaRepo.findMany(
      this.prisma.farm,
      { undefined },
      { device: true },
    );
    return farms.map((fm) => fm.device);
  }

  async updateDeviceStatus(deviceId: string, status: string): Promise<void> {
    await this.prismaRepo.updateMany(
      this.prisma.farm,
      {
        device: {
          is: {
            deviceId,
          },
        },
      },
      {
        device: {
          upsert: {
            set: {
              deviceId,
              status,
            },
            update: {
              status,
            },
          },
        },
      },
    );
  }
}
