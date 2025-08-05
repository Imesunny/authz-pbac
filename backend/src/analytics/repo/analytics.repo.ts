import { Injectable } from '@nestjs/common';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { SensorDataEntity } from '@sensor/entity/sensor-data.entity';
import { InstanceEntity } from '@workflow/entity/instance.entity';
import { TaskEntity } from '@tasks/entity/task.entity';
import { SensorEntity, VPDTimeSeries } from '@sensor/entity/sensor.entity';
import { BadRequestHTTPException } from '@shared/error/error';
import { TimelineType } from '@analytics/dto/analytics.dto';
import { InstanceService } from '@workflow/instance/instance.service';
import { VpdParamId } from '@sensor/const';

@Injectable()
export class AnalyticsRepo {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
    private instanceService: InstanceService,
  ) {}

  async findById(
    zoneId: string,
    duration: number,
    parameterId: string,
  ): Promise<SensorDataEntity[]> {
    const curTime = new Date();
    const h = curTime.getHours();
    const startTime = new Date(curTime.setHours(h - duration));

    return this.prismaRepo.findMany(this.prisma.sensorTimeSeries, {
      zoneId,
      createdOn: {
        lte: new Date(),
        gte: startTime,
      },
      data: {
        some: { parameterId: parameterId },
      },
    });
  }

  async findSensorData(
    sensorId: string,
    duration: number,
    zoneId: string,
  ): Promise<SensorDataEntity[]> {
    const curTime = new Date();
    const h = curTime.getHours();
    const startTime = new Date(curTime.setHours(h - duration));

    return this.prismaRepo.findMany(
      this.prisma.sensorTimeSeries,
      {
        sensorId,
        zoneId,
        createdOn: {
          lte: new Date(),
          gte: startTime,
        },
      },
      undefined,
      undefined,
      {
        createdOn: 'asc',
      },
    );
  }

  async getVpdData(zoneId: string, duration: number, sensorId: string) {
    const curTime = new Date();
    const h = curTime.getHours();
    const startTime = new Date(curTime.setHours(h - duration));

    const vpds: VPDTimeSeries[] = await this.prismaRepo.findMany(
      this.prisma.vPDTimeSeries,
      {
        zoneId,
        createdOn: {
          lte: new Date(),
          gte: startTime,
        },
      },
      undefined,
      undefined,
      {
        createdOn: 'asc',
      },
    );

    const labels: any[] = [];
    const values: number[] = [];

    for (const vpd of vpds) {
      labels.push(vpd.createdOn);
      values.push(vpd.value);
    }

    return {
      uiLabel: 'VPD',
      unit: 'kPa',
      parameterId: VpdParamId,
      sensorId: sensorId,
      labels: labels,
      values: values,
    };
  }

  async getZoneSensorByParameterId(
    zoneId: string,
    parameterId: string,
  ): Promise<SensorEntity[]> {
    return this.prismaRepo.findMany(this.prisma.sensor, {
      zoneId,
      parameters: {
        some: { parameterId: parameterId },
      },
    });
  }

  // async getPolyhouseWorkflowInstances(
  //   polyhouseId: string,
  // ): Promise<InstanceEntity[]> {
  //   return this.prismaRepo.findMany(this.prisma.workflowInstance, {
  //     polyhouseId,
  //   });
  // }

  async getWorkflowInstances(id: string): Promise<InstanceEntity[]> {
    if (!id || id === 'undefined') {
      throw BadRequestHTTPException('Not valid taskId');
    }
    let where;
    if (id.startsWith('pl')) {
      where = {
        polyhouseId: id,
      };
    } else if (id.startsWith('fm')) {
      where = {
        farmId: id,
      };
    }
    return this.prismaRepo.findMany(this.prisma.workflowInstance, where);
  }

  async getWorkflowInstancesForGraph(id: string): Promise<{
    instances: InstanceEntity[];
    timeline: TimelineType;
  }> {
    if (!id) {
      throw BadRequestHTTPException('farmId is not valid');
    }
    return await this.instanceService.getWorkflowInstances(id);
  }

  async getTasks(id: string): Promise<TaskEntity[]> {
    let where;
    if (id.startsWith('pl')) {
      where = {
        polyhouseId: id,
        status: 'CLOSED',
      };
    } else if (id.startsWith('fm')) {
      where = {
        farmId: id,
        status: 'CLOSED',
      };
    } else if (id.startsWith('zn')) {
      where = {
        zoneId: id,
        status: 'CLOSED',
      };
    } else if (id.startsWith('nu')) {
      where = {
        nurseryId: id,
        status: 'CLOSED',
      };
    }
    return this.prismaRepo.findMany(this.prisma.task, where);
  }

  async getZoneSensorData(zoneId: string): Promise<SensorDataEntity[]> {
    const curTime = new Date();
    //const h = curTime.getHours();
    const startTime = new Date(curTime.getTime() - 4 * 60 * 60 * 1000);

    return this.prismaRepo.findMany(this.prisma.sensorTimeSeries, {
      zoneId,
      createdOn: {
        lte: new Date(),
        gte: startTime,
      },
    });
  }

  async getSensor(sensorId: string): Promise<SensorEntity> {
    return this.prismaRepo.findUnique(this.prisma.sensor, { sensorId });
  }

  async getZoneSensor(zoneId: string): Promise<SensorEntity[]> {
    return this.prismaRepo.findMany(this.prisma.sensor, { zoneId });
  }
}
