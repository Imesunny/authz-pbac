import { Injectable } from '@nestjs/common';
import { BaseRepository } from '@shared/repo/base.repo';
import { PrismaService } from '@database/prisma.service';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import {
  CreateDevicesBundle,
  DevicesBundle,
} from '@farm/entity/device.v2.entity';

import { RequestContext } from '@shared/context/context.request';
import {
  getDateFromMongoDate,
  getMongoID,
  toMongoId,
} from '@database/mng-utils';
import { NotFoundHTTPException } from '@shared/error/error';

@Injectable()
export class BundleRepo extends BaseRepository<DevicesBundle> {
  constructor(
    public prisma: PrismaService,
    public query: PrismaQueryExecute,
    public queryBuild: QueryBuilder,
    protected readonly requestContext: RequestContext,
  ) {
    super(query, prisma.bundle);
  }

  async insertDevicesBundle(
    entity: CreateDevicesBundle,
  ): Promise<DevicesBundle> {
    return this.createOne(this.queryBuild.CreateBuilder().Data(entity));
  }

  async getById(id: string): Promise<DevicesBundle> {
    return await this.findOne(
      this.queryBuild.FindOneBuilder().Where({ id: id }),
    );
  }

  async getBundle(id: string): Promise<any> {
    const bundle = await this.aggregate(
      this.queryBuild
        .Aggregate()
        .Match({ _id: toMongoId(id) })
        .Lookup({
          from: 'Device',
          localField: 'deviceIds',
          foreignField: '_id',
          as: 'devices',
        }),
    );

    if (!bundle.length) {
      throw NotFoundHTTPException('bundle not found with id: ' + id);
    }

    return bundle[0];
  }
}

export function mapDevice(device: any): any {
  return {
    id: getMongoID(device._id),
    deviceName: device.deviceName,
    version: device.version,
    manufacturedDate: device.manufacturedDate,
    devEUI: device.devEUI,
    deviceUuid: device.deviceUuid,
    status: device.status,
    type: device.type,
    skus: device.skus,
    description: device.description,
    createdAt: getDateFromMongoDate(device.createdAt),
    updatedAt: getDateFromMongoDate(device.updatedAt),
    installationDate: device.installationDate,
    farmId: device.farmId,
    organisationId: device.organisationId,
  };
}

export function mapDocument(doc: any): any {
  return {
    id: getMongoID(doc._id),
    deviceIds: doc.deviceIds.map(getMongoID),
    skus: doc.skus,
    createdAt: getDateFromMongoDate(doc.createdAt),
    updatedAt: getDateFromMongoDate(doc.updatedAt),
    devices: doc.devices.map(mapDevice),
  };
}
