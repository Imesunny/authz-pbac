import { SensorEntity } from '@sensor/entity/sensor.entity';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import {
  CreateSensorDto,
  UpdateSensorZoneByDeviceDTO,
} from '@sensor/dto/sensor.dto';
import { BaseRepository } from '@shared/repo/base.repo';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';

interface ISensorRepository {
  GetSensorsByDeviceID(deviceId: string): Promise<SensorEntity[]>;
  GetSensors(): Promise<SensorEntity[]>;

  GetSensorsWithGraph(
    zoneId: string,
    isGraph: string | undefined,
  ): Promise<SensorEntity[]>;

  GetSensor(id: string): Promise<SensorEntity>;

  DeleteSensor(id: string): Promise<void>;
}

@Injectable()
export class SensorRepository
  extends BaseRepository<SensorEntity>
  implements ISensorRepository
{
  constructor(
    public prisma: PrismaService,
    public prismaRepo: PrismaRepository,
    public query: PrismaQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, prisma.sensor);
  }

  async CreateSensor(sensor: CreateSensorDto): Promise<SensorEntity> {
    return await this.createOne(this.queryBuild.CreateBuilder().Data(sensor));
  }

  async createSnForDeviceV2(sensor: SensorEntity[]): Promise<SensorEntity> {
    return await this.createMany(
      this.queryBuild.CreateManyBuilder().Data(sensor),
    );
  }

  async GetSensorsByDeviceID(
    deviceId: string,
    isDashboard?: boolean,
  ): Promise<SensorEntity[]> {
    if (isDashboard) {
      return await this.findMany(
        this.queryBuild.FindBuilder().Where({
          deviceId,
          parameters: {
            some: {
              isGraph: true,
            },
          },
        }),
      );
    }
    return await this.findMany(
      this.queryBuild.FindBuilder().Where({ deviceId }),
    );
  }

  async GetSensors(): Promise<SensorEntity[]> {
    return await this.findMany(this.queryBuild.FindBuilder().WithTenant(false));
  }

  async getSensorsByZoneID(zoneId: string): Promise<SensorEntity[]> {
    return await this.findMany(this.queryBuild.FindBuilder().Where({ zoneId }));
  }

  async GetManualSensorWithGraph(
    deviceId: string,
    isGraph: string | undefined,
  ): Promise<SensorEntity[]> {
    let where: Record<string, any> = {
      deviceId,
      zoneId: null,
    };

    if (isGraph === 'true') {
      where = {
        ...where,
        parameters: {
          some: {
            isGraph: true,
          },
        },
      };
    } else if (isGraph === 'false') {
      where = {
        ...where,
        OR: [
          {
            parameters: {
              some: {
                isGraph: false,
              },
            },
          },
          {
            parameters: {
              some: {
                isGraph: null,
              },
            },
          },
        ],
      };
    }

    return await this.findMany(this.queryBuild.FindBuilder().Where(where));
  }

  async GetSensorsWithGraph(
    zoneId: string,
    isGraph: string | undefined,
  ): Promise<SensorEntity[]> {
    let where: Record<string, any> = {
      zoneId,
    };

    if (isGraph === 'true') {
      where = {
        ...where,
        parameters: {
          some: {
            isGraph: true,
          },
        },
      };
    } else if (isGraph === 'false') {
      where = {
        ...where,
        OR: [
          {
            parameters: {
              some: {
                isGraph: false,
              },
            },
          },
          {
            parameters: {
              some: {
                isGraph: null,
              },
            },
          },
        ],
      };
    }

    return await this.findMany(this.queryBuild.FindBuilder().Where(where));
  }

  async DeleteSensor(sensorId: string): Promise<void> {
    return this.deleteOne(
      this.queryBuild.DeleteOneBuilder().Where({ sensorId }),
    );
  }

  async GetSensor(sensorId: string): Promise<SensorEntity> {
    return this.findOne(this.queryBuild.FindOneBuilder().Where({ sensorId }));
  }

  async findSensorByDeviceId(deviceId: string): Promise<SensorEntity> {
    return this.findOne(this.queryBuild.FindOneBuilder().Where({ deviceId }));
  }

  async findSensorsByDeviceId(deviceId: string): Promise<SensorEntity[]> {
    return this.findMany(
      this.queryBuild.FindBuilder().Where({ deviceId }).WithTenant(false),
    );
  }

  async UpdateSensorByDeviceId(
    deviceId: string,
    dto: UpdateSensorZoneByDeviceDTO,
  ): Promise<SensorEntity> {
    return this.updateOne(
      this.queryBuild.UpdateOneBuilder().Where({ deviceId }).Data(dto),
    );
  }

  async GetSensorsByIds(sensorIds: string[]): Promise<SensorEntity[]> {
    return await this.aggregate(
      this.queryBuild
        .Aggregate()
        .Match({
          sensorId: {
            $in: sensorIds,
          },
        })
        .WithTenant(false),
    );
  }
}
