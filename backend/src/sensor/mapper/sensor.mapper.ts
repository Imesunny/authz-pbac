import {
  CreateSensorDataDTO,
  CreateSensorDto,
  Event,
  FarmSensorDto,
  Parameter,
  SensorResponseDto,
  SensorType,
  SqsMsgDto,
} from '@sensor/dto/sensor.dto';
import { SensorEntity } from '@sensor/entity/sensor.entity';
import { generateUniqueId } from '@shared/utils/utils';
import { CreateSensorDataEntity } from '@sensor/entity/sensor-data.entity';
import { ParameterByIdProvider } from '@shared/utils/parameter.map';
import { currentBSONDate } from '@shared/utils/date.utils';
import { newMongoID } from '@database/mng-utils';
import { Injectable } from '@nestjs/common';
import { RequestContext } from '@shared/context/context.request';
import { v4 as uuidV4 } from 'uuid';
import { calculateDuration } from '@shared/utils/duration';
import { HUMIDITY, TEMPERATURE } from '@shared/utils/constants';
import { VpdParamId } from '@sensor/const';
import { PreferenceEntity } from 'preferences/entity/preference.entity';
import { UnitConversionService } from 'preferences/unit-conversion/unit-conversion.service';
import {
  UniversalUnitConverter,
  ConversionData,
  SensorEntityForConversion,
} from '@shared/utils/universal-unit-converter';

@Injectable()
export class SensorMapper {
  constructor(
    private readonly context: RequestContext,
    private readonly universalUnitConverter: UniversalUnitConverter,
  ) {}
  static async toSensorResponse(
    sensorEntity: SensorEntity,
    isGraph: any = null,
    organisationId?: string,
    preferences?: PreferenceEntity[],
    unitConversionService?: UnitConversionService,
    universalConverter?: UniversalUnitConverter,
  ): Promise<SensorResponseDto> {
    let parameters = sensorEntity.parameters;

    if (isGraph === 'true') {
      parameters = parameters.filter((param) => {
        return param.isGraph;
      });
    }

    if (isGraph === 'false') {
      parameters = parameters.filter((param) => {
        return !param.isGraph;
      });
    }

    const updatedPm = await Promise.all(
      parameters.map(async (pm) => {
        const obj = ParameterByIdProvider.getEntry(pm.parameterId);
        let updatedParameter = { ...pm };

        if (preferences?.length) {
          const preference = preferences.find(
            (p) => p.parameterId === pm.parameterId,
          );
          if (preference && pm.currentValue !== undefined) {
            if (unitConversionService) {
              let fromUnit = pm.unit;
              let toUnit = preference.userPreferredUnit;
              if (preference.userPreferredUnit === 'Celcius') {
                toUnit = '°C';
              } else if (preference.userPreferredUnit === 'Percentage') {
                toUnit = '%';
              }
              if (pm.unit === 'Celcius') {
                fromUnit = '°C';
              } else if (pm.unit === 'Percentage') {
                fromUnit = '%';
              }
              const conversion = await unitConversionService.findByFromTo(
                fromUnit || '',
                toUnit,
              );

              if (conversion) {
                const value = Number(updatedParameter.currentValue);

                // Create conversion data for the universal converter
                const conversionData: ConversionData = {
                  fromUnit: fromUnit || '',
                  toUnit: toUnit,
                  formula: conversion.formula,
                  defaultParameters: conversion?.defaultParameters || {},
                }; // Use the universal unit converter with sensor entity and zone properties
                if (!universalConverter) {
                  throw new Error(
                    'UniversalUnitConverter is required for unit conversion',
                  );
                }
                const result = await universalConverter.convert(
                  value,
                  conversionData,
                  sensorEntity as SensorEntityForConversion,
                  organisationId || '',
                );

                updatedParameter = {
                  ...updatedParameter,
                  currentValue: result.toFixed(2),
                  unit: preference.userPreferredUnit,
                };
              }
            }
          }
        }
        if (obj) {
          return {
            ...updatedParameter,
            readObject: obj.readObject,
            writeObject: obj.writeObject,
          };
        }
        if (
          updatedParameter.isSchedule &&
          Array.isArray(updatedParameter.schedule)
        ) {
          return {
            ...updatedParameter,
            schedule: calculateDuration(updatedParameter.schedule),
          };
        }
        return updatedParameter;
      }),
    );

    return {
      ...sensorEntity,
      parameters: updatedPm,
    };

    // return sensorResponse;
  }

  static FromIOTSensorDataToSensorDataEntities(
    sensorData: SqsMsgDto,
    sensorVpds: Record<string, any> = {},
  ): CreateSensorDataEntity[] {
    const CreateSensorDataDTOs: CreateSensorDataEntity[] = [];
    const sensorParameterMap: Map<string, Parameter[]> = new Map();

    for (const event of sensorData.events) {
      for (const payload of event.payload) {
        const parameterList = sensorParameterMap.get(payload.sensorId);
        if (parameterList) {
          parameterList.push({
            parameterId: payload.parameter,
            value: payload.value,
            setting: payload.setting,
            schedule: payload.schedule,
          });

          sensorParameterMap.set(payload.sensorId, parameterList);
          continue;
        }

        sensorParameterMap.set(payload.sensorId, [
          {
            parameterId: payload.parameter,
            value: payload.value,
            setting: payload.setting,
            schedule: payload.schedule,
          },
        ]);
      }
    }

    for (const [sensorId] of sensorParameterMap) {
      const sensorParameter = sensorParameterMap.get(sensorId);
      if (sensorVpds[sensorId]) {
        sensorParameter?.push({
          parameterId: VpdParamId,
          value: sensorVpds[sensorId],
        });
      }

      const createSensorData: CreateSensorDataEntity = {
        _id: newMongoID(),
        deviceId: sensorData.device.id,
        farmId: sensorData.farm.id,
        sensorId: sensorId,
        zoneId: sensorData.zone.id,
        organisationId: sensorData.organisation.id,
        packetId: sensorData.packetId,
        eventId: sensorData.events[0].id,
        iotTimestamp: Number(sensorData.timestamp),
        sensorType: sensorData.events[0].type as SensorType,
        createdOn: currentBSONDate(),
        data: sensorParameter ? sensorParameter : [],
      };

      CreateSensorDataDTOs.push(createSensorData);
    }

    return CreateSensorDataDTOs;
  }

  toSensorEntity(createSensorDto: CreateSensorDto) {
    const customerId = this.context.getUserId();
    const sensorEntity = {
      ...createSensorDto,
      sensorId: generateUniqueId('sn'),
      createdBy: customerId,
      createdDate: new Date(),
      updatedBy: customerId,
      updatedDate: new Date(),
      organisationId: this.context.getOrganisationId(),
    };

    if (!sensorEntity.parameters) {
      sensorEntity.parameters = [];
    }

    return sensorEntity;
  }
  FromCreateSensorDataToSensorDataEntities(
    farmId: string,
    deviceId: string,
    sensorId: string,
    polyZnNurId: string,
    sensorData: CreateSensorDataDTO,
  ): CreateSensorDataEntity[] {
    const createSensorDataDTOs: CreateSensorDataEntity[] = [];

    for (const parameter of sensorData.parameters) {
      const parameters: Parameter[] = [];
      parameters.push({
        parameterId: parameter.parameterId,
        value: parameter.value,
      });

      const createSensorEntity: CreateSensorDataEntity = {
        deviceId: deviceId,
        farmId: farmId,
        zoneId: polyZnNurId,
        sensorId: sensorId,
        _id: newMongoID(),
        createdOn: currentBSONDate(),
        sensorType: 'parameters' as SensorType,
        organisationId: this.context.getOrganisationId(),
        packetId: uuidV4(),
        eventId: uuidV4(),
        iotTimestamp: parameter.time,
        data: parameters,
      };

      createSensorDataDTOs.push(createSensorEntity);
    }

    return createSensorDataDTOs;
  }

  static toFarmSensorDto(sensorResponse: SensorResponseDto[]): FarmSensorDto {
    const polyhouseSensors: any = {};
    const sortedArray = sensorResponse.sort((a, b) => {
      const labelA = a.parameters[0].uiLabel;
      const labelB = b.parameters[0].uiLabel;

      switch (true) {
        case labelA === TEMPERATURE:
          return -1;
        case labelB === TEMPERATURE:
          return 1;
        case labelA === HUMIDITY:
          return -1;
        case labelB === HUMIDITY:
          return 1;
        default:
          return 0;
      }
    });

    sortedArray.forEach((sensor) => {
      const { zoneId } = sensor;
      if (!polyhouseSensors[zoneId]) {
        polyhouseSensors[zoneId] = [];
      }
      polyhouseSensors[zoneId].push(sensor);
    });

    return { polyhouseSensors: polyhouseSensors };
  }

  static toSensorUpdateEvent(
    deviceId: string,
    zoneId: string,
    farmId: string,
    sensorId: string,
    orgId: string,
    events: Event[],
  ): SqsMsgDto {
    return {
      packetId: uuidV4(),
      timestamp: new Date().toISOString(),
      device: {
        id: deviceId,
      },
      zone: {
        id: zoneId,
      },
      farm: {
        id: farmId,
      },
      sensor: {
        id: sensorId,
      },
      organisation: {
        id: orgId,
      },
      events: events,
    };
  }
}
