import { Injectable, Logger } from '@nestjs/common';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaService } from '@database/prisma.service';
import { BadRequestHTTPException } from '@shared/error/error';
import { SensorEntity } from '@sensor/entity/sensor.entity';
import { FarmEntity, DeviceEntity } from '@farm/entity/farm.entity';
import {
  CreateParameterDto,
  UpdateParameterDto,
} from '@sensor/dto/parameter.dto';
import {
  ParameterEntity,
  IotCommandLogEntity,
  CommandStatusLog,
  CommandStatus,
} from '@sensor/entity/parameter.entity';
import { ApiClient } from '@shared/apiClient/api.client';
import { APIMethod } from '@shared/apiClient/const';
import { RequestBuilder } from '@shared/apiClient/request.builder';

@Injectable()
export class ParameterRepository {
  private chirpStackApi: ApiClient;
  constructor(
    private readonly prisma: PrismaService,
    private readonly prismaRepo: PrismaRepository,
  ) {
    this.chirpStackApi = new ApiClient(
      'https://device-console.sandbox.growloc.farm/api/',
    );
  }

  async findParameter(sensorId: string, parameterId: string) {
    const sensor: SensorEntity = await this.prismaRepo.findUnique(
      this.prisma.sensor,
      {
        sensorId,
      },
    );

    if (!sensor) {
      throw BadRequestHTTPException(
        `Sensor with  sensorId : ${sensorId} does not exists`,
      );
    }

    const parameter = sensor.parameters.find(
      (parameter) => parameter.parameterId === parameterId,
    );

    if (!parameter) {
      throw BadRequestHTTPException(
        `Parameter with  parameterId: ${parameterId} does not exist`,
      );
    }

    return { ...parameter, zoneId: sensor.zoneId };
  }

  async updateDeviceStatus(
    deviceId: string,
    status: string,
    lastPingPacketReceived: Date,
  ) {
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
              lastPingPacketReceived,
            },
            update: {
              status,
              lastPingPacketReceived,
            },
          },
        },
      },
    );
    // await this.prisma.$runCommandRaw({
    //   update: 'Farm',
    //   updates: [
    //     {
    //       q: { 'device.deviceId': deviceId },
    //       u: [
    //         {
    //           $set: {
    //             'device.status': status,
    //             'device.lastPingPacketReceived':
    //               lastPingPacketReceived.toISOString(),
    //           },
    //         },
    //       ],
    //       multi: false,
    //     },
    //   ],
    // });

    // const d = await this.prisma.$runCommandRaw({
    //   update: 'Farm',
    //   updates: [
    //     {
    //       q: { 'device.deviceId': `${deviceId}` },
    //       u: { $set: { 'device.status': 'abc' } },
    //     },
    //   ],
    //   ordered: false,
    //   writeConcern: { w: 'majority', wtimeout: 5000 },
    // });

    // const farm = await this.prisma.farm.findRaw({
    //   filter: { 'device.deviceId': deviceId },
    // });

    //console.log(farm);
  }

  async getDevice(
    sensorId: string,
  ): Promise<{ farmId: string; device: DeviceEntity }> {
    const sensors: SensorEntity = await this.prismaRepo.findUnique(
      this.prisma.sensor,
      { sensorId },
    );
    const deviceId = sensors.deviceId;
    const farms = await this.prisma.farm.findRaw({
      filter: { 'device.deviceId': deviceId },
    });

    const farm = (JSON.parse(JSON.stringify(farms)) as FarmEntity[])[0];
    return {
      farmId: farm.farmId,
      device: farm.device,
    };
  }

  async create(
    sensorId: string,
    parameter: CreateParameterDto,
  ): Promise<ParameterEntity> {
    const sensor: SensorEntity = await this.prismaRepo.update(
      this.prisma.sensor,
      { sensorId },
      { parameters: { push: parameter } },
    );

    return sensor.parameters.find(
      (pm) => pm.parameterId === parameter.parameterId,
    ) as ParameterEntity;
  }

  async update(
    parameter: UpdateParameterDto,
    parameterId: string,
    sensorId: string,
  ): Promise<ParameterEntity> {
    const sn: SensorEntity = await this.prismaRepo.findUnique(
      this.prisma.sensor,
      {
        sensorId,
      },
    );

    if (
      sn &&
      sn?.parameters &&
      sn?.sensorId === sensorId &&
      sn.parameters.some((pm) => pm?.parameterId === parameterId)
    ) {
      const sensor: SensorEntity = await this.prismaRepo.update(
        this.prisma.sensor,
        { sensorId },
        {
          updatedDate: new Date(),
          parameters: {
            updateMany: {
              where: {
                parameterId,
              },
              data: parameter,
            },
          },
        },
      );
      const param = sensor.parameters.find(
        (pm) => pm.parameterId === parameterId,
      ) as ParameterEntity;

      if (
        param.parameterId === 'PMAIR1A2B3R' ||
        param.parameterId === 'PMCOO1A2B3T'
      ) {
        Logger.log('make a network call');
        const buildRequest = new RequestBuilder(
          APIMethod.POST,
          'devices/0080E115000AD079/queue',
        )
          .setData({
            deviceQueueItem: {
              fPort: 2,
              data: 'ESIzRKq7zN0=',
              devEUI: '0080E115000AD079',
            },
          })
          .setHeader(
            'Authorization',
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhcGlfa2V5X2lkIjoiMWZiZDQwZjYtMTI0OS00NzVlLWJlODItNDRiMTNlMTA3MmU2IiwiYXVkIjoiYXMiLCJpc3MiOiJhcyIsIm5iZiI6MTczNDc5MDkzOCwic3ViIjoiYXBpX2tleSJ9.dlLW-WKLMh4KJLepBqB7jM_9RC5D16sW5MfLoR50yhk',
          );

        await this.chirpStackApi.request<any>(buildRequest);
      }

      return param;
    }

    return new ParameterEntity();
  }

  async findAll(sensorId: string): Promise<ParameterEntity[]> {
    return await this.prismaRepo.findUnique(this.prisma.sensor, { sensorId });
  }

  async insertCommand(
    command: IotCommandLogEntity,
  ): Promise<IotCommandLogEntity> {
    return await this.prismaRepo.insertOne(this.prisma.iotCommandLog, command);
  }

  async deleteSchedule(
    parameterId: string,
    sensorId: string,
    scheduleId: string,
  ): Promise<void> {
    const sensor = await this.prisma.sensor.findUnique({
      where: { sensorId },
    });

    if (!sensor) return;

    const updatedParameters = sensor.parameters.map((parameter) => {
      if (parameter.parameterId !== parameterId) return parameter;

      const schedule = Array.isArray(parameter.schedule)
        ? parameter.schedule
        : [];

      const updatedSchedule = schedule.filter(
        (sce): sce is { id: string | number } =>
          sce != null &&
          typeof sce === 'object' &&
          'id' in sce &&
          sce.id != scheduleId,
      );

      return {
        ...parameter,
        schedule: updatedSchedule,
      };
    });

    await this.prisma.sensor.update({
      where: { sensorId },
      data: { parameters: updatedParameters },
    });
  }

  async UpdateSchedule(
    sensorId: string,
    parameterId: string,
    payload: any,
  ): Promise<any> {
    const sensor = await this.prisma.sensor.findUnique({
      where: { sensorId },
    });

    if (!sensor) return null;

    const updatedParameters = sensor.parameters.map((parameter) => {
      if (parameter.parameterId !== parameterId) return parameter;
      const schedule = Array.isArray(parameter.schedule)
        ? parameter.schedule
        : [];

      const scheduleIndex = schedule.findIndex(
        (sce: any) => sce.id == payload.id,
      );
      const updatedSchedule =
        scheduleIndex > -1
          ? schedule.map((sce: any, index: number) =>
              index === scheduleIndex ? payload : sce,
            )
          : [...schedule, payload];
      return {
        ...parameter,
        schedule: updatedSchedule,
      };
    });

    return this.prisma.sensor.update({
      where: { sensorId },
      data: { parameters: updatedParameters },
    });
  }
  async updateIotCommand(
    log: CommandStatusLog,
    id: string,
  ): Promise<IotCommandLogEntity> {
    return this.prismaRepo.update(
      this.prisma.iotCommandLog,
      { id },
      {
        status: log.status,
        // updatedDate: new Date(),
        commandStatusLogs: { push: log },
      },
    );
  }

  async findQueuedCommand(deviceId: string): Promise<IotCommandLogEntity[]> {
    return await this.prismaRepo.findMany(this.prisma.iotCommandLog, {
      deviceId,
      status: CommandStatus.QUEUED,
    });
  }

  async findCurrentParameterValue(
    sensorId: string,
    parameterId: string,
  ): Promise<void> {
    console.log(sensorId, parameterId);
  }

  async getCommandLogs(
    sensorId: string,
    parameterId: string,
  ): Promise<IotCommandLogEntity[]> {
    const orderBy = [
      {
        createdDate: 'desc',
      },
    ];
    return this.prismaRepo.findMany(
      this.prisma.iotCommandLog,
      {
        sensorId,
        parameterId,
      },
      undefined,
      undefined,
      orderBy,
    );
  }
}
