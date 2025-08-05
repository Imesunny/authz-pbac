import { LoggerService } from '@shared/logger/logger';
import {
  NetDeviceDataParserStrategy,
  ParsedSensorData,
  ParsedSensorParam,
} from './parser.strategy';
import { SqsEventValidator } from '@sensor/validators/sqs.event.validator';
import { SensorParameterEventDto, SqsMsgDto } from '@sensor/dto/sensor.dto';
import { DevV1sensorParameterTransform } from '@sensor/sensor.service';
import { CreateSensorDataEntity } from '@sensor/entity/sensor-data.entity';
import { SensorMapper } from '@sensor/mapper/sensor.mapper';
import { SensorRepository } from '@sensor/repo/sensor.repo';
import { Injectable } from '@nestjs/common';
import { calculateVPD, HumidityParamId, TempParamId } from '@sensor/const';
import { SensorEntity } from '@sensor/entity/sensor.entity';

@Injectable()
export class DeviceV1Parser implements NetDeviceDataParserStrategy {
  private readonly logger = new LoggerService(DeviceV1Parser.name);
  private eventValidator: SqsEventValidator;

  constructor(private sensorRepository: SensorRepository) {
    this.eventValidator = new SqsEventValidator();
  }

  async parse(msg: any): Promise<ParsedSensorData> {
    let data = msg as SqsMsgDto;

    const parsedSensorParam: ParsedSensorParam[] = [];

    const val = await this.eventValidator.validateEvent(
      SensorParameterEventDto,
      data,
    );
    if (!val.isValid) {
      this.logger.error(`sensor data validation failed ${val.errors}`);

      return {
        sensors: [],
        sensorEntities: [],
      };
    }

    data = DevV1sensorParameterTransform(data);

    const sensorVpds = await this.getZoneVPD(data);

    const sensorDataEntities: CreateSensorDataEntity[] =
      SensorMapper.FromIOTSensorDataToSensorDataEntities(data, sensorVpds);

    for (const entity of sensorDataEntities) {
      parsedSensorParam.push({
        sensorId: entity.sensorId,
        params: entity.data,
      });
    }

    return {
      sensorEntities: sensorDataEntities,
      sensors: parsedSensorParam,
    };
  }

  async getZoneVPD(sensorData: SqsMsgDto) {
    try {
      const sensorIds: string[] = [];
      let tempSensorValues: { sensorId: string; value: number }[] = [];
      let humiditySensorValues: number[] = [];

      for (const event of sensorData.events) {
        for (const payload of event.payload) {
          if (payload.parameter === TempParamId) {
            sensorIds.push(payload.sensorId);
            tempSensorValues.push({
              sensorId: payload.sensorId,
              value: payload.value,
            });
          }
          if (payload.parameter === HumidityParamId) {
            sensorIds.push(payload.sensorId);
            humiditySensorValues.push(payload.value);
          }
        }
      }

      const sensors = await this.sensorRepository.GetSensorsByIds(sensorIds);

      if (
        sensors.length !== sensorIds.length ||
        tempSensorValues.length !== humiditySensorValues.length
      ) {
        this.logger.Log(
          'vpd can not be calculated because of incomplete of temperature and humidity',
          { tempSensorValues, humiditySensorValues },
        );

        return {};
      }

      const sensorMap: Record<string, SensorEntity> = {};
      const sensorVpd: Record<string, number> = {};
      for (const sen of sensors) {
        sensorMap[sen.sensorId] = sen;
      }

      tempSensorValues = tempSensorValues.sort((a, b) => b.value - a.value);
      humiditySensorValues = humiditySensorValues.sort((a, b) => a - b);

      for (let i = 0; i < tempSensorValues.length; i++) {
        const sensorId = tempSensorValues[i].sensorId;
        sensorVpd[sensorId] = calculateVPD(
          humiditySensorValues[i],
          tempSensorValues[i].value,
        );

        this.logger.Log(`vpd added for sensor: ${sensorId}`);
      }

      return sensorVpd;

      // const vpds: VPDTimeSeries[] = [];
      //
      // for (let i = 0; i < tempSensorValues.length; i++) {
      //   vpds.push({
      //     _id: newMongoID(),
      //     deviceId: sensorData.device.id,
      //     farmId: sensorData.farm.id,
      //     sensorId: tempSensorValues[i].sensorId,
      //     zoneId: sensorData.zone.id,
      //     value: calculateVPD(
      //       humiditySensorValues[i],
      //       tempSensorValues[i].value,
      //     ),
      //     organisationId: sensorData.organisation.id,
      //     packetId: sensorData.packetId,
      //     iotTimestamp: Date.now() / 1000,
      //     createdOn: currentBSONDate(),
      //   });
      // }
      //
      // if (vpds.length > 0) {
      //   await this.sensorDataService.insertVpdDataList(vpds);
      // }
    } catch (error) {
      this.logger.Error('error during saving vpd data: ', error);
      throw error;
    }
  }
}
