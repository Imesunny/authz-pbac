import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { BaseRepository } from '@shared/repo/base.repo';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import {
  AssignFarmToDeviceDTO,
  DeviceType,
  NetworkDeviceStatus,
} from '@farm/dto/device.v2.dto';
import { RequestContext } from '@shared/context/context.request';
import {
  CreateDeviceV2Entity,
  DeviceV2Entity,
  NetworkDeviceEntity,
  UpdateDeviceV2Entity,
} from '@farm/entity/device.v2.entity';
import { FarmService } from '@farm/farm.service';
import { NotFoundHTTPException } from '@shared/error/error';

@Injectable()
export class DeviceV2Repo extends BaseRepository<DeviceV2Entity> {
  constructor(
    public prisma: PrismaService,
    public prismaRepo: PrismaRepository,
    public query: PrismaQueryExecute,
    public queryBuild: QueryBuilder,
    protected readonly requestContext: RequestContext,
    @Inject(forwardRef(() => FarmService))
    private farmService: FarmService,
  ) {
    super(query, prisma.device);
  }

  async insertDevice(entity: CreateDeviceV2Entity): Promise<DeviceV2Entity> {
    return this.createOne(this.queryBuild.CreateBuilder().Data(entity));
  }

  async getDevice(deviceId: string): Promise<DeviceV2Entity> {
    return this.findOne(
      this.queryBuild
        .FindOneBuilder()
        .Where({ id: deviceId })
        .WithTenant(false),
    );
  }

  async getOnlineDevices(): Promise<DeviceV2Entity[]> {
    return this.findMany(
      this.queryBuild
        .FindBuilder()
        .Where({
          networkDevice: {
            is: {
              status: {
                equals: NetworkDeviceStatus.ONLINE,
              },
            },
          },
        })
        .WithTenant(false),
    );
  }
  async updateDevice(
    deviceId: string,
    entity: UpdateDeviceV2Entity,
  ): Promise<DeviceV2Entity> {
    return this.updateById(
      this.queryBuild
        .UpdateByIdBuilder()
        .Id(deviceId)
        .Data(entity)
        .WithTenant(false),
    );
  }
  async updateDeviceNetworkDetails(
    deviceId: string,
    entity: NetworkDeviceEntity,
  ): Promise<DeviceV2Entity> {
    return this.updateById(
      this.queryBuild
        .UpdateByIdBuilder()
        .Id(deviceId)
        .Data({ networkDevice: entity })
        .WithTenant(false),
    );
  }

  async updateDeviceStatus(
    deviceId: string,
    status: string,
  ): Promise<DeviceV2Entity> {
    const device = await this.getDevice(deviceId);
    const deviceNetwork = device.networkDevice;
    if (deviceNetwork) {
      deviceNetwork.status = status as NetworkDeviceEntity['status'];
    }
    return this.updateById(
      this.queryBuild
        .UpdateByIdBuilder()
        .Id(deviceId)
        .Data({
          networkDevice: deviceNetwork,
        })
        .WithTenant(false),
    );
  }

  async getDeviceByDevEUI(devEUI: string): Promise<DeviceV2Entity> {
    const devices = await this.aggregate(
      this.queryBuild.Aggregate().Match({ 'networkDevice.devEUI': devEUI }),
    );

    return devices[0];
  }

  async getDevicesByIds(deviceIds: string[]): Promise<DeviceV2Entity[]> {
    return this.findMany(
      this.queryBuild.FindBuilder().Where({ id: { in: deviceIds } }),
    );
  }

  async getDevices(): Promise<DeviceV2Entity[]> {
    return this.findMany(
      this.queryBuild.FindBuilder().OrderBy({ createdAt: 'desc' }),
    );
  }

  async getOrgDevices(farmId: string): Promise<DeviceV2Entity[]> {
    const farm = await this.farmService.getFarm(farmId);

    if (!farm) {
      throw NotFoundHTTPException('farm not found with id: ' + farmId);
    }

    return this.findMany(
      this.queryBuild
        .FindBuilder()
        .Where({
          organisationId: this.requestContext.getOrganisationId(),
          id: { in: farm.deviceIds },
          type: {
            not: { equals: DeviceType.ROUTER },
          },
        })
        .OrderBy({ createdAt: 'desc' }),
    );
  }

  async assignFarmToDevice(
    deviceId: string,
    dto: AssignFarmToDeviceDTO,
  ): Promise<DeviceV2Entity> {
    const device = await this.getDevice(deviceId);

    return this.updateById(
      this.queryBuild
        .UpdateByIdBuilder()
        .Id(deviceId)
        .Data({
          location: {
            ...device.location,
            farmId: dto.farmId,
          },
          description: dto.description,
          installationDetails: {
            installedDate: Date.now(),
          },
        })
        .WithTenant(false),
    );
  }

  async assignZoneToDevice(
    deviceId: string,
    zoneId: string,
  ): Promise<DeviceV2Entity> {
    const device = await this.getDevice(deviceId);

    return this.updateById(
      this.queryBuild
        .UpdateByIdBuilder()
        .Id(deviceId)
        .Data({
          location: {
            ...device.location,
            zoneId: zoneId,
          },
        })
        .WithTenant(false),
    );
  }
}
