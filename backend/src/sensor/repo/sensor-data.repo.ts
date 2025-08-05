import { Injectable } from '@nestjs/common';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaService } from '@database/prisma.service';
import { SensorDataEntity } from '@sensor/entity/sensor-data.entity';

@Injectable()
export class SensorDataRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaRepo: PrismaRepository,
  ) {}

  async findAllSensorData(sensorId: string): Promise<SensorDataEntity> {
    const sensorData = await this.prismaRepo.findMostRecent(
      this.prisma.sensorTimeSeries,
      { sensorId },
      { createdOn: 'desc' },
    );

    return sensorData[0] as SensorDataEntity;
  }

  async findRecentSensorData(
    zoneId: string,
    sensorId: string,
  ): Promise<SensorDataEntity> {
    const sensorData = await this.prismaRepo.findMostRecent(
      this.prisma.sensorTimeSeries,
      { zoneId, sensorId },
      { createdOn: 'desc' },
    );

    return sensorData[0] as SensorDataEntity;
  }

  async getLatestSensorValue(sensorId: string): Promise<SensorDataEntity> {
    const sensorData = await this.prismaRepo.findMostRecent(
      this.prisma.sensorTimeSeries,
      { sensorId },
      { createdOn: 'desc' },
    );
    return sensorData[0] as SensorDataEntity;
  }
}
