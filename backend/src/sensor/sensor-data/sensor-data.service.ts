import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { SensorDataRepository } from '@sensor/repo/sensor-data.repo';
import {
  CreateSensorDataEntity,
  SensorDataEntity,
} from '@sensor/entity/sensor-data.entity';
import { handleMongoRawQueryError } from '@database/mng-errs';
import { PrismaRepository } from '@database/prisma.repository';
import { SensorEntity, VPDTimeSeries } from '@sensor/entity/sensor.entity';
import { NotFoundHTTPException } from '@error/error';
import { FarmEntity } from '@farm/entity/farm.entity';
import { FarmService } from '@farm/farm.service';
import {
  CreateParameterDTO,
  SensorParameter,
  UpdateParameterDto,
} from '@sensor/dto/parameter.dto';
import { PrismaService } from '@database/prisma.service';
import { RequestContext } from '@shared/context/context.request';
import { CreateSensorDataDTO } from '@sensor/dto/sensor.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class SensorDataService {
  constructor(
    private readonly sensorDataRepo: SensorDataRepository,
    private readonly prismaRepo: PrismaRepository,
    @Inject(forwardRef(() => FarmService))
    private readonly farmService: FarmService,
    private readonly prisma: PrismaService,
    private readonly context: RequestContext,
  ) {}

  async findAllSensorData(sensorId: string): Promise<SensorDataEntity> {
    return this.sensorDataRepo.findAllSensorData(sensorId);
  }

  async findRecentSensorData(
    zoneId: string,
    sensorId: string,
  ): Promise<SensorDataEntity> {
    return this.sensorDataRepo.findRecentSensorData(zoneId, sensorId);
  }

  async createSensorDataManually(
    sensorId: string,
    farmId: string,
    polyZnNurId: string,
    sensorDataEntities: CreateSensorDataEntity[],
    createSensorDataDTO: CreateSensorDataDTO,
  ): Promise<void> {
    const sensor = (await this.prisma.sensor.findFirst({
      where: { sensorId, organisationId: this.context.getOrganisationId() },
    })) as SensorEntity;

    if (!sensor || !sensor.parameters) {
      throw NotFoundHTTPException(
        `sensor or either sensor parameter not found: ${sensorId}`,
      );
    }

    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }

    const polyhouseIDs: string[] = [];
    const zoneIDs: string[] = [];
    const nurseryIDs: string[] = [];

    for (const polyhouse of farm.polyhouses) {
      polyhouseIDs.push(polyhouse.polyhouseId);
      for (const zone of polyhouse.zones) {
        zoneIDs.push(zone.zoneId);
      }

      for (const nursery of polyhouse.nurseries) {
        nurseryIDs.push(nursery.nurseryId);
      }
    }

    if (
      !polyhouseIDs.includes(polyZnNurId) &&
      !zoneIDs.includes(polyZnNurId) &&
      !nurseryIDs.includes(polyZnNurId)
    ) {
      throw new BadRequestException(
        'polyhouseId or zoneId or nurseryId is not valid',
      );
    }

    await this.validateSensorParametersValues(sensor, sensorDataEntities);

    await this.insertSensorDataList(sensorDataEntities);

    const latestTimeParameter = createSensorDataDTO.parameters.reduce(
      (
        acc: Record<string, CreateParameterDTO>,
        parameter: CreateParameterDTO,
      ) => {
        const { parameterId } = parameter;

        if (!acc[parameterId] || parameter.time > acc[parameterId].time) {
          acc[parameterId] = {
            parameterId: parameter.parameterId,
            value: parameter.value,
            time: parameter.time,
          };
        }

        return acc;
      },
      {},
    );

    sensor.parameters = sensor.parameters.map((parameter: SensorParameter) => {
      const updateParameter = latestTimeParameter[parameter.parameterId];
      if (updateParameter) {
        parameter.currentValue = updateParameter.value
          ? String(updateParameter.value)
          : parameter.currentValue;
      }

      return parameter;
    });

    const updateParameters = {
      parameters: {
        set: sensor.parameters,
      },
      updatedDate: new Date(),
    };

    await this.prismaRepo.update(
      this.prisma.sensor,
      { sensorId: sensorId },
      updateParameters,
    );

    // handle vpd thing
  }

  async insertSensorDataList(
    sensorDataEntities: CreateSensorDataEntity[],
  ): Promise<void> {
    try {
      if (!sensorDataEntities.length) {
        return Logger.log('sensor data list is empty');
      }

      const resp: Prisma.JsonObject = await this.prismaRepo.insertManyRaw(
        'SensorTimeSeries',
        sensorDataEntities,
      );

      handleMongoRawQueryError(resp);
    } catch (error) {
      throw error;
    }
  }

  async validateSensorParametersValues(
    sensor: SensorEntity,
    sensorDataEntities: CreateSensorDataEntity[],
  ) {
    for (const sensorDataEntity of sensorDataEntities) {
      const parameterMap: Map<string, UpdateParameterDto> = new Map();
      for (const parameter of sensorDataEntity.data) {
        parameterMap.set(parameter.parameterId, {
          currentValue: String(parameter.value),
          setting: parameter.setting,
          schedule: parameter.schedule,
        });
      }

      sensor.parameters.map((parameter) => {
        const updateParameter = parameterMap.get(parameter.parameterId);
        if (updateParameter) {
          if (
            parameter['minValue'] &&
            updateParameter.currentValue &&
            Number(updateParameter.currentValue) < Number(parameter['minValue'])
          ) {
            throw new BadRequestException(
              `${parameter.uiLabel} value should not less then minimum value (${parameter['minValue']})`,
            );
          }

          if (
            parameter['maxValue'] &&
            updateParameter.currentValue &&
            Number(updateParameter.currentValue) > Number(parameter['maxValue'])
          ) {
            throw new BadRequestException(
              `${parameter.uiLabel} value should not greater then maximum value (${parameter['maxValue']})`,
            );
          }
        }
      });
    }
  }

  async getLatestSensorValue(sensorId: string): Promise<SensorDataEntity> {
    const result = await this.sensorDataRepo.getLatestSensorValue(sensorId);
    return result;
  }
  async insertVpdDataList(vpdList: VPDTimeSeries[]): Promise<void> {
    try {
      const resp: Prisma.JsonObject = await this.prismaRepo.insertManyRaw(
        'VPDTimeSeries',
        vpdList,
      );

      handleMongoRawQueryError(resp);
    } catch (error) {
      throw error;
    }
  }
}
