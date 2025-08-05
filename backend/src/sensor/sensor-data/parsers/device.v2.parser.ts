import { LoggerService } from '@shared/logger/logger';
import {
  NetDeviceDataParserStrategy,
  ParsedSensorData,
  ParsedSensorParam,
} from './parser.strategy';
import {
  SensorNodeDeviceDataV2DTO,
  SensorDataV2Payload,
} from '@sensor/v2/entity/entity';
import {
  forwardRef,
  Inject,
  Injectable,
  NotImplementedException,
} from '@nestjs/common';
import { SensorRepository } from '@sensor/repo/sensor.repo';

import {
  ClimateParamIds,
  EnergyMeterParamIds,
  SensorParameterIds,
  SensorParameterKeys,
  SoilHumidityParam,
  SoilParamIds,
  WaterParamIds,
} from '@sensor/v2/const';
import { v4 as uuidV4 } from 'uuid';
import { ClsService } from 'nestjs-cls';
import { FarmService } from '@farm/farm.service';
import { CreateSensorDataEntity } from '@sensor/entity/sensor-data.entity';
import { getMongoID, newMongoID } from '@shared/database/mng-utils';
import { currentBSONDate } from '@shared/utils/date.utils';
import { Parameter, SensorType } from '@sensor/dto/sensor.dto';
import { calculateET0FromSensorData, calculateVPD } from '@sensor/const';
import { SensorEntity } from '@sensor/entity/sensor.entity';
import { DeviceV2Service } from '@farm/device/device.v2.service';
import { DeviceType } from '@farm/dto/device.v2.dto';
import { DeviceV2Entity } from '@farm/entity/device.v2.entity';
import { plainToInstance } from 'class-transformer';
import {
  SensorParameterValueTransform,
  SensorService,
} from '@sensor/sensor.service';
import { DoseOperationTypes } from './dosing.parser/const';
import { DoseDataPayloadDTO, WeatherStationPayloadDTO } from './dto/parser.dto';
import {
  parameterWaterFlowMeasurementTypeMap,
  parameterWaterPressureMeasurementTypeMap,
  parameterWeatherMeasurementTypeMap,
} from '@farm/utils/const';

export const estimateVWC = (rhPercent: number) => {
  const thetaS = 0.45; // Saturated water content
  const lambda = 4; // Soil texture constant

  if (rhPercent < 0 || rhPercent > 100) {
    throw new Error('Relative Humidity must be between 0 and 100');
  }

  const rhFraction = rhPercent / 100;
  const vwc = thetaS * Math.pow(rhFraction, 1 / lambda);

  return parseFloat((vwc * 100).toFixed(2)); // Return as percentage (e.g. 28.00)
};

@Injectable()
export class DeviceV2Parser implements NetDeviceDataParserStrategy {
  private readonly logger = new LoggerService(DeviceV2Parser.name);

  constructor(
    private sensorRepository: SensorRepository,
    @Inject(forwardRef(() => FarmService))
    private farmService: FarmService,
    private readonly cls: ClsService,
    private deviceV2Service: DeviceV2Service,
    @Inject(forwardRef(() => SensorService))
    private readonly sensorService: SensorService,
  ) {}

  async parse(data: any): Promise<ParsedSensorData> {
    const parsedPayload: SensorDataV2Payload = data;

    const device = await this.deviceV2Service.getDeviceByDevEUI(
      parsedPayload.deviceInfo?.devEui,
    );

    if (!device) {
      this.logger.log('device not found with dev EUI: ', parsedPayload.devEUI);

      return {
        sensorEntities: [],
        sensors: [],
      };
    }

    const sensors = await this.sensorRepository.findSensorsByDeviceId(
      getMongoID(device._id),
    );
    if (!sensors.length) {
      this.logger.log('sensors not available');

      return {
        sensorEntities: [],
        sensors: [],
      };
    }

    if (!device?.location?.farmId && !device.organisationId) {
      device.location = {
        farmId: '',
        lat: 0,
        long: 0,
        zoneId: '',
      };
    }

    // const farm = this.farmService.getFarmWithoutTenant(device.location.farmId);
    // if (!farm) {
    //   this.logger.Log(
    //     'farm not found for device: ' + device.networkDevice.devEUI,
    //   );
    // }

    if (device.type == DeviceType.CLIMATE_SOIL_NODE) {
      return await this.processNodeDevice(parsedPayload, device, sensors);
    }

    if (device.type === DeviceType.CONTROLLER_DOSING_UNIT) {
      return await this.processDoseDeviceSensorData(
        parsedPayload,
        device,
        sensors,
      );
    }

    if (device.type === DeviceType.WEATHER_STATION) {
      return await this.processWeatherStationData(
        parsedPayload,
        device,
        sensors,
      );
    }

    if (device.type === DeviceType.WATER_PRESSURE_SENSOR) {
      return await this.processWaterPressureData(
        parsedPayload,
        device,
        sensors,
      );
    }

    if (device.type === DeviceType.WATER_FLOW_METER) {
      return await this.processWaterFlowData(parsedPayload, device, sensors);
    }

    throw new NotImplementedException(
      device.type + 'parser functionality not implemented',
    );
  }

  private async processNodeDevice(
    payload: SensorDataV2Payload,
    device: DeviceV2Entity,
    sensors: SensorEntity[],
  ): Promise<ParsedSensorData> {
    const farm = await this.farmService.getFarm(device.location.farmId);
    const sensorEntities = await this.sensorService.findAllZoneSensors(
      device.location.farmId,
      'true',
    );
    const weatherSensor = sensorEntities.find(
      (sensor) => sensor.sensorComponent === 'WEATHER_STATION',
    );
    const sensorData: SensorNodeDeviceDataV2DTO = plainToInstance(
      SensorNodeDeviceDataV2DTO,
      payload.object,
      {
        excludeExtraneousValues: true,
      },
    );

    await this.cls.run(async () => {
      this.cls.set('organisationId', device.organisationId);
    });

    let temperature = '';
    let humidity = '';
    // let light = '';
    const soilParam: Parameter[] = [];
    const climateParam: Parameter[] = [];

    for (const [key, value] of Object.entries(sensorData)) {
      if (SoilParamIds[key]) {
        soilParam.push({
          parameterId: SoilParamIds[key],
          value:
            SoilParamIds[key] === SoilHumidityParam
              ? estimateVWC(Number(SensorParameterValueTransform(value)))
              : SensorParameterValueTransform(value),
        });
      }

      if (ClimateParamIds[key]) {
        climateParam.push({
          parameterId: ClimateParamIds[key],
          value: SensorParameterValueTransform(value),
        });
      }

      if (key === SensorParameterKeys.weatherTemperature) temperature = value;
      if (key === SensorParameterKeys.weatherHumidity) humidity = value;
    }

    if (temperature && humidity) {
      climateParam.push({
        parameterId: SensorParameterIds[SensorParameterKeys.vpd],
        value: calculateVPD(Number(humidity), Number(temperature)),
      });
    }
    if (temperature && weatherSensor && humidity) {
      const now = new Date();
      const dayOfYear = Math.floor(
        (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) /
          86400000,
      );
      const latitude = farm.location.lat;

      const windSpeedKmph = weatherSensor.parameters.find(
        (param) =>
          param.parameterId ===
          parameterWeatherMeasurementTypeMap?.['Wind Speed'],
      );

      const pressureHpa = weatherSensor.parameters.find(
        (param) =>
          param.parameterId ===
          parameterWeatherMeasurementTypeMap?.['Barometric Pressure'],
      );

      const light = weatherSensor.parameters.find(
        (param) =>
          param.parameterId ===
          parameterWeatherMeasurementTypeMap?.['Light Intensity'],
      );

      const et = calculateET0FromSensorData({
        temperature: Number(temperature),
        humidity: Number(humidity),
        windSpeedKmph: Number(windSpeedKmph?.currentValue || 0),
        pressureHpa: Number(pressureHpa?.currentValue || 0),
        lightLux: Number(light?.currentValue || 0),
        latitude: Number(latitude),
        dayOfYear: dayOfYear,
      });

      climateParam.push({
        parameterId: SensorParameterIds[SensorParameterKeys.et],
        value: et,
      });
    }

    const entities: CreateSensorDataEntity[] = [];
    const sensorParamList: ParsedSensorParam[] = [];

    for (const sensor of sensors) {
      if (sensor.sensorComponent === 'SOIL_SENSOR_1') {
        const sensorEntity: CreateSensorDataEntity = {
          _id: newMongoID(),
          deviceId: sensor.deviceId,
          farmId: device.location.farmId,
          zoneId: sensor.zoneId ? sensor.zoneId : '',
          sensorId: sensor.sensorId,
          createdOn: currentBSONDate(),
          sensorType: 'parameters' as SensorType,
          organisationId: device.organisationId,
          packetId: uuidV4(),
          eventId: uuidV4(),
          iotTimestamp: Math.floor(Date.now() / 1000),
          data: soilParam,
        };

        entities.push(sensorEntity);
        sensorParamList.push({ sensorId: sensor.sensorId, params: soilParam });
      }

      if (sensor.sensorComponent === 'CLIMATE') {
        const sensorEntity: CreateSensorDataEntity = {
          _id: newMongoID(),
          deviceId: sensor.deviceId,
          farmId: device.location.farmId,
          zoneId: sensor.zoneId ? sensor.zoneId : '',
          sensorId: sensor.sensorId,
          createdOn: currentBSONDate(),
          sensorType: 'parameters' as SensorType,
          organisationId: device.organisationId,
          packetId: uuidV4(),
          eventId: uuidV4(),
          iotTimestamp: Math.floor(Date.now() / 1000),
          data: climateParam,
        };

        entities.push(sensorEntity);
        sensorParamList.push({
          sensorId: sensor.sensorId,
          params: climateParam,
        });
      }
    }

    return {
      sensorEntities: entities,
      sensors: sensorParamList,
      devEUI: device.networkDevice.devEUI,
    };
  }

  private async processDoseDeviceSensorData(
    payload: SensorDataV2Payload,
    device: DeviceV2Entity,
    sensors: SensorEntity[],
  ): Promise<ParsedSensorData> {
    const sensorData: DoseDataPayloadDTO = plainToInstance(
      DoseDataPayloadDTO,
      payload.object,
      {
        excludeExtraneousValues: true,
      },
    );

    if (sensorData.type !== DoseOperationTypes.HEARTBEAT) {
      return {
        sensorEntities: [],
        sensors: [],
      };
    }

    await this.cls.run(async () => {
      this.cls.set('organisationId', device.organisationId);
    });

    const doseWaterParams: Parameter[] = [];
    const energyParams: Parameter[] = [];
    for (const [key, value] of Object.entries(sensorData)) {
      if (WaterParamIds[key]) {
        doseWaterParams.push({
          parameterId: WaterParamIds[key],
          value: SensorParameterValueTransform(value),
        });
      }
      if (EnergyMeterParamIds[key]) {
        energyParams.push({
          parameterId: EnergyMeterParamIds[key],
          value: SensorParameterValueTransform(value),
        });
      }
    }

    const entities: CreateSensorDataEntity[] = [];
    const sensorParamList: ParsedSensorParam[] = [];

    for (const sensor of sensors) {
      if (sensor.sensorComponent === 'WATER_SENSOR_1') {
        const sensorEntity: CreateSensorDataEntity = {
          _id: newMongoID(),
          deviceId: sensor.deviceId,
          farmId: device.location?.farmId ? device.location.farmId : '',
          zoneId: sensor.zoneId ? sensor.zoneId : '',
          sensorId: sensor.sensorId,
          createdOn: currentBSONDate(),
          sensorType: 'parameters' as SensorType,
          organisationId: device.organisationId,
          packetId: uuidV4(),
          eventId: uuidV4(),
          iotTimestamp: Math.floor(Date.now() / 1000),
          data: doseWaterParams,
        };

        entities.push(sensorEntity);
        sensorParamList.push({
          sensorId: sensor.sensorId,
          params: doseWaterParams,
        });
      } else {
        const sensorEntity: CreateSensorDataEntity = {
          _id: newMongoID(),
          deviceId: sensor.deviceId,
          farmId: device.location?.farmId ? device.location.farmId : '',
          zoneId: sensor.zoneId ? sensor.zoneId : '',
          sensorId: sensor.sensorId,
          createdOn: currentBSONDate(),
          sensorType: 'parameters' as SensorType,
          organisationId: device.organisationId,
          packetId: uuidV4(),
          eventId: uuidV4(),
          iotTimestamp: Math.floor(Date.now() / 1000),
          data: energyParams,
        };

        entities.push(sensorEntity);
        sensorParamList.push({
          sensorId: sensor.sensorId,
          params: energyParams,
        });
      }
    }

    return {
      devEUI: device.networkDevice.devEUI,
      sensorEntities: entities,
      sensors: sensorParamList,
      gpios: sensorData.activeGPIOs,
    };
  }
  private async processWeatherStationData(
    payload: SensorDataV2Payload,
    device: DeviceV2Entity,
    sensors: SensorEntity[],
  ): Promise<ParsedSensorData> {
    const json = payload.object;
    const sensorData: WeatherStationPayloadDTO = plainToInstance(
      WeatherStationPayloadDTO,
      json,
      {
        excludeExtraneousValues: true,
      },
    );

    await this.cls.run(async () => {
      this.cls.set('organisationId', device.organisationId);
    });

    const weatherStationParams: Parameter[] = [];

    if (sensorData.valid && sensorData.messages) {
      for (const message of sensorData.messages) {
        if (Array.isArray(message)) {
          for (const measurement of message) {
            const parameterId =
              parameterWeatherMeasurementTypeMap[measurement.type];
            if (parameterId) {
              weatherStationParams.push({
                parameterId: parameterId,
                value: SensorParameterValueTransform(
                  measurement.measurementValue,
                ),
              });
            }
          }
        }
      }
    }

    const entities: CreateSensorDataEntity[] = [];
    const sensorParamList: ParsedSensorParam[] = [];

    const sensorEntity: CreateSensorDataEntity = {
      _id: newMongoID(),
      deviceId: sensors[0].deviceId,
      farmId: device.location?.farmId ? device.location.farmId : '',
      zoneId: sensors[0].zoneId ? sensors[0].zoneId : '',
      sensorId: sensors[0].sensorId,
      createdOn: currentBSONDate(),
      sensorType: 'parameters' as SensorType,
      organisationId: device.organisationId,
      packetId: uuidV4(),
      eventId: uuidV4(),
      iotTimestamp: Math.floor(Date.now() / 1000),
      data: weatherStationParams,
    };

    entities.push(sensorEntity);
    sensorParamList.push({
      sensorId: sensors[0].sensorId,
      params: weatherStationParams,
    });

    return {
      devEUI: device.networkDevice.devEUI,
      sensorEntities: entities,
      sensors: sensorParamList,
    };
  }

  private async processWaterPressureData(
    payload: SensorDataV2Payload,
    device: DeviceV2Entity,
    sensors: SensorEntity[],
  ): Promise<ParsedSensorData> {
    const json = payload.object;

    await this.cls.run(async () => {
      this.cls.set('organisationId', device.organisationId);
    });

    const waterPressureParams: Parameter[] = [];

    for (const [key, value] of Object.entries(json)) {
      const parameterId = parameterWaterPressureMeasurementTypeMap[key];
      if (parameterId) {
        waterPressureParams.push({
          parameterId: parameterId,
          value:
            parameterId === 'PMWATERPRES'
              ? SensorParameterValueTransform(value) * 10
              : SensorParameterValueTransform(value),
        });
      }
    }

    const entities: CreateSensorDataEntity[] = [];
    const sensorParamList: ParsedSensorParam[] = [];

    const sensorEntity: CreateSensorDataEntity = {
      _id: newMongoID(),
      deviceId: sensors[0].deviceId,
      farmId: device.location?.farmId ? device.location.farmId : '',
      zoneId: sensors[0].zoneId ? sensors[0].zoneId : '',
      sensorId: sensors[0].sensorId,
      createdOn: currentBSONDate(),
      sensorType: 'parameters' as SensorType,
      organisationId: device.organisationId,
      packetId: uuidV4(),
      eventId: uuidV4(),
      iotTimestamp: Math.floor(Date.now() / 1000),
      data: waterPressureParams,
    };

    entities.push(sensorEntity);
    sensorParamList.push({
      sensorId: sensors[0].sensorId,
      params: waterPressureParams,
    });

    return {
      devEUI: device.networkDevice.devEUI,
      sensorEntities: entities,
      sensors: sensorParamList,
    };
  }

  private async processWaterFlowData(
    payload: SensorDataV2Payload,
    device: DeviceV2Entity,
    sensors: SensorEntity[],
  ): Promise<ParsedSensorData> {
    const json = payload.object;

    await this.cls.run(async () => {
      this.cls.set('organisationId', device.organisationId);
    });

    const waterFlowParams: Parameter[] = [];

    for (const [key, value] of Object.entries(json)) {
      const parameterId = parameterWaterFlowMeasurementTypeMap[key];
      if (parameterId) {
        waterFlowParams.push({
          parameterId: parameterId,
          value: SensorParameterValueTransform(value),
        });
      }
    }

    const entities: CreateSensorDataEntity[] = [];
    const sensorParamList: ParsedSensorParam[] = [];

    const sensorEntity: CreateSensorDataEntity = {
      _id: newMongoID(),
      deviceId: sensors[0].deviceId,
      farmId: device.location?.farmId ? device.location.farmId : '',
      zoneId: sensors[0].zoneId ? sensors[0].zoneId : '',
      sensorId: sensors[0].sensorId,
      createdOn: currentBSONDate(),
      sensorType: 'parameters' as SensorType,
      organisationId: device.organisationId,
      packetId: uuidV4(),
      eventId: uuidV4(),
      iotTimestamp: Math.floor(Date.now() / 1000),
      data: waterFlowParams,
    };

    entities.push(sensorEntity);
    sensorParamList.push({
      sensorId: sensors[0].sensorId,
      params: waterFlowParams,
    });

    return {
      devEUI: device.networkDevice.devEUI,
      sensorEntities: entities,
      sensors: sensorParamList,
    };
  }
}
