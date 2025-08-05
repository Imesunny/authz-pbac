import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaService } from '@database/prisma.service';
import { CreateSensorDataEntity } from '@sensor/entity/sensor-data.entity';
import {
  CommandAckEventDto,
  CreateSensorDto,
  CtrlPingEventDto,
  Event,
  EventType,
  Parameter,
  SensorDataPayload,
  SensorParameterEventDto,
  SqsMsgDto,
  UpdateSensorZoneByDeviceDTO,
} from '@sensor/dto/sensor.dto';
import { SensorEntity } from '@sensor/entity/sensor.entity';
import { FarmEntity } from '@farm/entity/farm.entity';
import {
  COMMAND_ACK_RECEIVED,
  DOWNLINK_ACK_RECIEVED,
  DOWNLINK_ACK_UPLINK_RECIEVED,
  PING_PACKET_RECEIVED,
  SENSOR_DATA_UPDATED,
  SENSOR_EVENT_RECEIVED,
  SQS_NETWORK_DEVICE_EVT,
} from '@shared/utils/event.constant';
import { ParameterRepository } from '@sensor/repo/parameter.repository';
import { SqsEventValidator } from '@sensor/validators/sqs.event.validator';
import * as fs from 'fs';
import * as path from 'path';
import { S3Service } from '@shared/aws/s3.service';
import { FileService } from '@sensor/file.service';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import {
  ParameterDataType,
  SensorParameter,
  UpdateParameterDto,
} from '@sensor/dto/parameter.dto';
import { SensorDataService } from '@sensor/sensor-data/sensor-data.service';
import { SensorRepository } from '@sensor/repo/sensor.repo';
import { generateUniqueId } from '@shared/utils/utils';
import { SetPrecision } from '@shared/utils/number.utils';
import { PolyhouseService } from '@farm/polyhouse/polyhouse.service';
import {
  calculateVPD,
  HumidityParamId,
  SensorLocation,
  TempParamId,
  VpdParamId,
} from '@sensor/const';

import { ClsService } from 'nestjs-cls';
import { LoggerService } from '@shared/logger/logger';
import { JsonParserContext } from './sensor-data/parsers/json.parser.context';
import { ParsedSensorData } from './sensor-data/parsers/parser.strategy';
import { NotFoundHTTPException } from '@error/error';
import { DeviceV2Repo } from '@farm/device/repo/device.v2.repo';
import { DeviceV2Service } from '@farm/device/device.v2.service';
import { SensorDataV2Payload } from './v2/entity/entity';
import { DosingPayloadParser } from './sensor-data/parsers/dosing.parser/dosing.context.parser';
import { DoseOperationTypes } from './sensor-data/parsers/dosing.parser/const';
import { DeviceConfigurationService } from '@farm/device/device.config.service.v2';
import { DeviceType } from '@farm/dto/device.v2.dto';
import { SensorMapper } from './mapper/sensor.mapper';
import { FarmService } from '@farm/farm.service';
import { AlertConfigService } from 'rule/alert-config.service';
import { defaultSensorRules } from 'rule/utils';
import { AlertRuleMapper } from 'rule/mapper/alert.rule.mapper';
import { EtParam, VpdParam } from './v2/const';

interface Months {
  [key: number]: string;
}

const Months: Months = {
  0: 'jan',
  1: 'feb',
  2: 'march',
  3: 'april',
  4: 'may',
  5: 'june',
  6: 'july',
  7: 'aug',
  8: 'sept',
  9: 'oct',
  10: 'nov',
  11: 'dec',
};

export class demoAcc {
  farmId: string;
  organisationId: string;
  owner: string;
  contact: string;
  deviceId: string;
  sensorId: string;
}

const maxSensorDataFileSize = 200000000; // 200Mb
let sensorDataFilePath: string;
const zipExtension = '.zip';
const textExtension = '.txt';

export interface ISensorService {
  findAll(deviceId: string): Promise<SensorEntity[]>;
  findAllSensors(): Promise<SensorEntity[]>;
  findAllPolyhouseSensors(
    deviceId: string,
    farmId: string,
    polyhouseId: string,
  ): Promise<SensorEntity[]>;

  findAllZoneSensors(
    zoneId: string,
    isGraph?: string,
    withZoneAndNursery?: boolean,
    farmId?: string,
  ): Promise<SensorEntity[]>;

  create(sensor: CreateSensorDto): Promise<SensorEntity>;

  delete(sensorId: string): Promise<void>;

  handleSqsMsgEvent(msg: any): Promise<void>; // Consider adding specific event types here for better clarity
  sensorEventProcessor(sensorData: ParsedSensorData): Promise<void>;

  handleScheduleUpdate(sensorData: SqsMsgDto): Promise<void>;

  updateSensorParameter(
    sensorId: string,
    parameters: Parameter[],
  ): Promise<SensorEntity>;
}

@Injectable()
export class SensorService implements ISensorService {
  private readonly logger = new LoggerService(SensorService.name);
  private eventValidator: SqsEventValidator;
  private readonly sensorDataJSONDir: string;

  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
    private eventEmitter: EventEmitter2,
    private parameterRepo: ParameterRepository,
    private s3Service: S3Service,
    private fileService: FileService,
    private sensorDataService: SensorDataService,
    private configurationService: ConfigurationService,
    private sensorRepository: SensorRepository,
    private polyhouseService: PolyhouseService,
    @Inject(forwardRef(() => FarmService))
    private farmService: FarmService,
    @Inject(forwardRef(() => AlertConfigService))
    private alertConfigService: AlertConfigService,
    private readonly cls: ClsService,
    private deviceV2Service: DeviceV2Service,
    private deviceV2Config: DeviceConfigurationService,
    private readonly jsonParserContext: JsonParserContext,
    private readonly dosingPayloadParser: DosingPayloadParser,
    private deviceV2Repo: DeviceV2Repo,
  ) {
    this.eventValidator = new SqsEventValidator();
    this.sensorDataJSONDir = getSensorDataStoredPath();
  }

  async findAll(
    deviceId: string,
    isDashboard?: boolean,
  ): Promise<SensorEntity[]> {
    return await this.sensorRepository.GetSensorsByDeviceID(
      deviceId,
      isDashboard,
    );
  }

  async findAllSensors(): Promise<SensorEntity[]> {
    return await this.sensorRepository.GetSensors();
  }
  async findSensorById(sensorId: string): Promise<SensorEntity> {
    return await this.sensorRepository.GetSensor(sensorId);
  }

  async findSensorByDeviceId(deviceId: string): Promise<SensorEntity> {
    const sensor = await this.sensorRepository.findSensorByDeviceId(deviceId);
    if (!sensor) {
      throw NotFoundHTTPException(
        'sensor not found with deviceId: ' + deviceId,
      );
    }

    return sensor;
  }

  async findSensorsByDeviceId(deviceId: string): Promise<SensorEntity[]> {
    return await this.sensorRepository.findSensorsByDeviceId(deviceId);
  }

  async UpdateSensorByDeviceId(
    deviceId: string,
    dto: UpdateSensorZoneByDeviceDTO,
  ): Promise<SensorEntity> {
    return await this.sensorRepository.UpdateSensorByDeviceId(deviceId, dto);
  }

  async findAllPolyhouseSensors(
    deviceId: string,
    farmId: string,
    polyhouseId: string,
  ): Promise<SensorEntity[]> {
    const sensors: SensorEntity[] =
      await this.sensorRepository.GetSensorsByDeviceID(deviceId);

    // TODO: Should come from farm service
    const farms: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      {
        farmId,
      },
    );
    const polyhouse = farms.polyhouses.find(
      (pl) => pl.polyhouseId === polyhouseId,
    );
    let response: SensorEntity[] = [];
    if (polyhouse) {
      polyhouse.zones.map((zone) => {
        const sn = sensors.filter((it) => it.zoneId === zone.zoneId);
        response = [...response, ...sn];
      });
    }
    return response;
  }

  async findAllZoneSensors(
    zoneId: string,
    isGraph: string | undefined,
    withZoneAndNursery?: boolean,
    farmId?: string,
    deviceId?: string,
  ): Promise<SensorEntity[]> {
    let sensors = await this.sensorRepository.GetSensorsWithGraph(
      zoneId,
      isGraph,
    );
    if (withZoneAndNursery && farmId) {
      const polyhouse = await this.polyhouseService.getPolyhouse(
        farmId,
        zoneId,
      );

      // Create an array of promises for zone sensors
      const zonePromises = polyhouse.zones.map(async (zone) => {
        const zoneSensors = await this.sensorRepository.GetSensorsWithGraph(
          zone.zoneId,
          'true',
        );
        for (const sensor of zoneSensors) {
          sensor.area = `Zone ${zone.name}`;
        }
        return zoneSensors;
      });

      // Create an array of promises for nursery sensors
      const nurseryPromises = polyhouse.nurseries.map(async (nursery) => {
        const nurserySensors = await this.sensorRepository.GetSensorsWithGraph(
          nursery.nurseryId,
          'true',
        );
        for (const sensor of nurserySensors) {
          sensor.area = `Nursery ${nursery.name}`;
        }
        return nurserySensors;
      });

      // Wait for all promises to resolve
      const zoneSensorsArray = await Promise.all(zonePromises);
      const nurserySensorsArray = await Promise.all(nurseryPromises);
      const manualSensors =
        await this.sensorRepository.GetManualSensorWithGraph(
          deviceId as string,
          isGraph,
        );
      for (const sensor of manualSensors) {
        sensor.area = 'Manual';
      }
      // Flatten the arrays and merge with the initial sensors
      sensors = [
        ...sensors,
        ...zoneSensorsArray.flat(),
        ...nurserySensorsArray.flat(),
        ...manualSensors,
      ];
      return sensors;
    }
    if (deviceId) {
      const manualSensors: SensorEntity[] =
        await this.sensorRepository.GetManualSensorWithGraph(deviceId, isGraph);

      const updateManualSensors = manualSensors.map(async (manualSensor) => {
        const currentValue = await this.sensorDataService.findRecentSensorData(
          zoneId,
          manualSensor.sensorId,
        );
        if (currentValue) {
          const updatedParameter = manualSensor.parameters.map((parameter) => {
            const recentValue = currentValue.data.find(
              (dataIndex) => dataIndex.parameterId === parameter.parameterId,
            );
            if (recentValue) {
              return {
                ...parameter,
                currentValue: String(recentValue.value),
              };
            } else return { ...parameter };
          });

          return {
            ...manualSensor,
            parameters: [...updatedParameter],
          };
        }

        return {
          ...manualSensor,
          parameters: manualSensor.parameters.map((parameter) => {
            return {
              ...parameter,
              currentValue: '',
            };
          }),
        };
      });

      const updateManualSensorsArray: SensorEntity[] = await Promise.all(
        updateManualSensors,
      );

      sensors = [...sensors, ...updateManualSensorsArray];
    }
    return sensors;
  }

  async getSensorsByZoneID(zoneId: string): Promise<SensorEntity[]> {
    return await this.sensorRepository.getSensorsByZoneID(zoneId);
  }

  async create(sensor: CreateSensorDto): Promise<SensorEntity> {
    const parameters = sensor.parameters;
    parameters?.map((parameter) => {
      if (!parameter.parameterId)
        parameter.parameterId = generateUniqueId('pm');
    });
    const result = await this.sensorRepository.CreateSensor(sensor);
    await this.createDefaultAlertConfig(result);
    return result;
  }

  async createSensorsForDeviceV2(entities: SensorEntity[]) {
    return this.sensorRepository.createSnForDeviceV2(entities);
  }

  async createDefaultAlertConfig(sensor: SensorEntity): Promise<void> {
    const parameters = sensor.parameters;
    const farm = await this.farmService.getFarmByDeviceId(sensor.deviceId);
    if (!farm) return;
    for (const parameter of parameters) {
      const alertConfig = defaultSensorRules[parameter.parameterId];
      if (alertConfig) {
        const conditions = alertConfig.conditions;
        const rootKey = Object.keys(conditions)[0];
        const conditionArray = conditions[rootKey];
        conditionArray.map((condition: any) => {
          condition.params.sensorId = sensor.sensorId;
          condition.fact = sensor.sensorId + parameter.parameterId;
        });
        alertConfig.organisationId = sensor.organisationId;
        alertConfig.subscribers = [sensor.createdBy];
        alertConfig.farmId = farm.farmId;
        await this.alertConfigService.addAlertConfig(
          AlertRuleMapper.toCreateAlertConfig(
            alertConfig,
            sensor.createdBy,
            sensor.organisationId,
          ),
        );
      }
    }
  }

  async delete(sensorId: string): Promise<void> {
    await this.sensorRepository.DeleteSensor(sensorId);
  }

  @OnEvent(SQS_NETWORK_DEVICE_EVT)
  async handleSqsMsgEvent(msg: any): Promise<void> {
    const data = msg as SqsMsgDto;

    if (data && data?.events && data.events.length) {
      data.events.map(async (event) => {
        switch (event.type) {
          case EventType.CTRL_PING:
            this.logger.log(`ping packet received ${JSON.stringify(msg)}`);
            const { isValid, errors } = await this.eventValidator.validateEvent(
              CtrlPingEventDto,
              data,
            );
            if (isValid) {
              this.eventEmitter.emit(PING_PACKET_RECEIVED, data);
            } else {
              this.logger.error(`ctrl ping validation failed ${errors}`);
            }
            break;

          case EventType.parameters:
            this.logger.log(`sensor data receivied ${msg}`);
            const val = await this.eventValidator.validateEvent(
              SensorParameterEventDto,
              data,
            );
            if (val.isValid) {
              const netDevV1Strategy = this.jsonParserContext.getStrategy('v1');
              const parsedV1SensorData = await netDevV1Strategy.parse(msg);

              // data = DevV1sensorParameterTransform(data);
              this.eventEmitter.emit(SENSOR_EVENT_RECEIVED, parsedV1SensorData);
            } else {
              this.logger.error(`sensor data validation failed ${val.errors}`);
            }
            break;

          case EventType.COMMAND_ACK:
            this.logger.log(`command ack received ${msg}`);
            const cval = await this.eventValidator.validateEvent(
              CommandAckEventDto,
              data,
            );
            if (cval.isValid) {
              this.eventEmitter.emit(COMMAND_ACK_RECEIVED, data);
            } else {
              this.logger.error(`command ack validation failed ${cval.errors}`);
            }

            break;

          default:
            break;
        }
      });
    } else {
      this.logger.Log(
        'sqs network v2 device received body: ',
        JSON.stringify(msg),
      );

      const parsedPayload: SensorDataV2Payload = msg;

      if (parsedPayload.queueItemId) {
        this.eventEmitter.emit(DOWNLINK_ACK_RECIEVED, parsedPayload);
      }
      if (
        !parsedPayload.object ||
        parsedPayload?.object?.error ||
        !isRecord(parsedPayload.object)
      ) {
        this.logger.log(
          'object json not available in the v2 device payload: ',
          parsedPayload,
        );
        return;
      }
      const parsedJSONData: Record<string, string> = parsedPayload.object;
      const deviceType = parsedJSONData.deviceType;

      if (
        ![
          DeviceType.CLIMATE_SOIL_NODE as string,
          DeviceType.CONTROLLER_DOSING_UNIT as string,
          DeviceType.WEATHER_STATION as string,
          DeviceType.WATER_PRESSURE_SENSOR as string,
          DeviceType.WATER_FLOW_METER as string,
        ].includes(deviceType)
      ) {
        this.logger.log('device type is not valid: ', deviceType);
        return;
      }

      if (
        deviceType === DeviceType.CLIMATE_SOIL_NODE ||
        deviceType === DeviceType.WEATHER_STATION ||
        deviceType === DeviceType.WATER_PRESSURE_SENSOR ||
        deviceType === DeviceType.WATER_FLOW_METER
      ) {
        const netDevV2Strategy = this.jsonParserContext.getStrategy('v2');
        const parsedV2SensorData = await netDevV2Strategy.parse(msg);

        const filteredSensors = parsedV2SensorData.sensors.filter((sensor) => {
          const hasNonZeroValue = sensor.params.some((param) => {
            if (
              param.parameterId !== VpdParam &&
              param.parameterId !== EtParam
            ) {
              return parseFloat(String(param.value)) !== 0;
            }
            return true;
          });
          return hasNonZeroValue;
        });

        if (filteredSensors.length > 0) {
          const filteredData: ParsedSensorData = {
            ...parsedV2SensorData,
            sensors: filteredSensors,
            sensorEntities: parsedV2SensorData.sensorEntities.filter((entity) =>
              filteredSensors.some((s) => s.sensorId === entity.sensorId),
            ),
          };
          this.eventEmitter.emit(SENSOR_EVENT_RECEIVED, filteredData);
        }
        return;
      }
      // if (deviceType === DeviceType.WEATHER_STATION) {
      //   const netDevV2Strategy = this.jsonParserContext.getStrategy('v2');
      //   const parsedV2SensorData = await netDevV2Strategy.parse(msg);
      //   this.eventEmitter.emit(SENSOR_EVENT_RECEIVED, parsedV2SensorData);

      //   return;
      // }

      const type = parsedJSONData.type;

      switch (type) {
        case DoseOperationTypes.HEARTBEAT:
          const netDevV2Strategy = this.jsonParserContext.getStrategy('v2');
          const parsedV2SensorData = await netDevV2Strategy.parse(msg);

          this.eventEmitter.emit(SENSOR_EVENT_RECEIVED, parsedV2SensorData);

          break;

        case DoseOperationTypes.BOOT:
          const bootPayloadParser = this.dosingPayloadParser.getStrategy(
            DoseOperationTypes.BOOT,
          );
          bootPayloadParser.process(parsedPayload);

          break;

        case DoseOperationTypes.ALARM:
          const alarmPayloadParser = this.dosingPayloadParser.getStrategy(
            DoseOperationTypes.ALARM,
          );
          alarmPayloadParser.process(parsedPayload);

          break;

        case DoseOperationTypes.SETTINGS:
          const doseSettingPayloadParser = this.dosingPayloadParser.getStrategy(
            DoseOperationTypes.SETTINGS,
          );
          doseSettingPayloadParser.process(parsedPayload);

          break;
        case DoseOperationTypes.ACKNOWLEDGEMENT:
          this.eventEmitter.emit(DOWNLINK_ACK_UPLINK_RECIEVED, parsedPayload);
          break;

        default:
          this.logger.log('unhandled operation type: ', type);
          return;
      }
    }
  }

  async handleScheduleUpdate(sensorData: SqsMsgDto): Promise<void> {
    sensorData.events.map((ev) => {
      ev.payload.map((pl) => {
        if (pl.schedule) {
          this.parameterRepo.update(
            {
              schedule: pl.schedule,
            },
            pl.parameter,
            pl.sensorId,
          );
        }
      });
    });
  }

  async updateSensorParameter(
    sensorId: string,
    parameters: Parameter[],
    vpds: Record<string, number> = {},
  ): Promise<SensorEntity> {
    const sensor: SensorEntity = await this.findSensorById(sensorId);

    if (!sensor || !sensor.parameters) {
      throw new NotFoundException(
        `sensor or either sensor parameter not found: ${sensorId}`,
      );
    }

    const updateParameterMap: Map<string, UpdateParameterDto> = new Map();
    for (const parameter of parameters) {
      updateParameterMap.set(parameter.parameterId, {
        currentValue: String(parameter.value),
        setting: parameter.setting,
        schedule: parameter.schedule,
      });
    }

    sensor.parameters = sensor.parameters.map((parameter) => {
      const updateParameter = updateParameterMap.get(parameter.parameterId);
      if (updateParameter) {
        parameter.currentValue = updateParameter.currentValue
          ? updateParameter.currentValue
          : parameter.currentValue;
        parameter.setting = updateParameter.setting
          ? updateParameter.setting
          : parameter.setting;
        parameter.schedule = updateParameter.schedule
          ? updateParameter.schedule
          : parameter.schedule;
      }

      return parameter;
    });

    if (vpds[sensorId]) {
      await this.updateVPDParameter(sensor, { value: vpds[sensorId] });
    }

    const updateParameters = {
      parameters: {
        set: sensor.parameters,
      },
      updatedDate: new Date(),
    };

    return await this.prismaRepo.update(
      this.prisma.sensor,
      { sensorId: sensorId },
      updateParameters,
    );
  }

  async updateVPDParameter(
    sensor: SensorEntity,
    vpdParam: { value: number },
  ): Promise<SensorEntity> {
    if (!sensor || !sensor.parameters) {
      throw new NotFoundException(
        `sensor or either sensor parameter not found for vpd: ${sensor.sensorId}`,
      );
    }

    let vpdAvailable = false;
    const vpdDescription: string =
      !sensor.location || sensor.location === SensorLocation.Inside
        ? 'polyhouse inside vpd'
        : 'polyhouse outside vpd';

    let sensorParameters: SensorParameter[] = sensor.parameters;

    sensorParameters = sensorParameters.map((sensorParam) => {
      if (sensorParam.parameterId === VpdParamId) {
        sensorParam.currentValue = String(vpdParam.value);
        vpdAvailable = true;
      }

      return sensorParam;
    });

    if (!vpdAvailable) {
      sensorParameters.push({
        parameterId: VpdParamId,
        currentValue: String(vpdParam.value),
        uiLabel: 'VPD',
        description: vpdDescription,
        visiblity: '',
        defaultValue: '',
        minValue: '',
        maxValue: '',
        isWriteable: true,
        isSchedule: false,
        isGraph: false,
        readDataType: ParameterDataType.Integer,
        writeDataType: ParameterDataType.Integer,
        setting: '',
        unit: 'kPa',
      });
    }

    const updateParameters = {
      parameters: {
        set: sensorParameters,
      },
      updatedDate: new Date(),
    };

    return await this.prismaRepo.update(
      this.prisma.sensor,
      { sensorId: sensor.sensorId },
      updateParameters,
    );
  }

  @OnEvent(SENSOR_EVENT_RECEIVED)
  async sensorEventProcessor(sensorData: ParsedSensorData) {
    try {
      for (const sensorEntity of sensorData.sensorEntities) {
        const events: Event[] = [];

        events.push({
          id: sensorEntity.deviceId,
          type: '',
          timestamp: Date.now(),
          health: { status: '' },
          payload: sensorEntity.data.map((param) => {
            return {
              sensorId: sensorEntity.sensorId,
              parameter: param.parameterId,
              value: param.value,
              schedule: param.schedule,
            };
          }),
        });

        const eventData = SensorMapper.toSensorUpdateEvent(
          sensorEntity.deviceId,
          sensorEntity.zoneId,
          sensorEntity.farmId,
          sensorEntity.sensorId,
          sensorEntity.organisationId,
          events,
        );

        this.eventEmitter.emit(SENSOR_DATA_UPDATED, eventData);
      }

      await this.handleSensorDataStoreProcess(sensorData.sensorEntities);

      for (const entity of sensorData.sensors) {
        try {
          await this.updateSensorParameter(entity.sensorId, entity.params);
        } catch (error) {
          this.logger.Error(
            'error during parameter updating: ',
            JSON.stringify(error),
          );
        }
      }

      await this.manageSensorDataFiles();
      this.logger.Log('sensor data saved');
    } catch (error) {
      this.logger.Log(
        'error in sensor data operations: ',
        JSON.stringify(error),
      );

      throw error;
    }
  }

  async getCurrentSensorDataFilePath(): Promise<string> {
    try {
      const currentMonthName = getCurrentMonth();
      const newSensorDataFileName = `${currentMonthName}_${Date.now().toString()}${textExtension}`;

      if (isDirEmpty(this.sensorDataJSONDir)) {
        const newSensorDataFilePath = path.join(
          this.sensorDataJSONDir,
          newSensorDataFileName,
        );

        await this.fileService.createFile(newSensorDataFilePath, '');

        return newSensorDataFilePath;
      }

      if (sensorDataFilePath) {
        const size = this.fileService.calculateFileSize(sensorDataFilePath);
        const baseName = this.fileService.getFileBaseName(sensorDataFilePath);

        if (
          size < maxSensorDataFileSize &&
          baseName.includes(currentMonthName)
        ) {
          return sensorDataFilePath;
        }
      }

      const files = fs.readdirSync(this.sensorDataJSONDir);
      for (const file of files) {
        const fileBaseName: string = this.fileService.getFileBaseName(file);

        if (fileBaseName.includes(currentMonthName)) {
          const filePath = path.join(this.sensorDataJSONDir, file);
          const size = this.fileService.calculateFileSize(filePath);
          if (size < maxSensorDataFileSize) {
            return filePath;
          }
        }
      }

      const newSensorDataFilePath = path.join(
        this.sensorDataJSONDir,
        newSensorDataFileName,
      );

      await this.fileService.createFile(newSensorDataFilePath, '');

      return newSensorDataFilePath;
    } catch (error) {
      throw new Error('failed to get current sensor data file path.');
    }
  }

  async manageSensorDataFiles(): Promise<void> {
    let files = fs.readdirSync(path.join(this.sensorDataJSONDir));
    for (const file of files) {
      const filePath = path.join(this.sensorDataJSONDir, file);
      const baseName = this.fileService.getFileBaseName(filePath);
      const currentMonth = getCurrentMonth();

      const fileSize = this.fileService.calculateFileSize(filePath);
      if (
        fileSize > maxSensorDataFileSize ||
        !baseName.includes(currentMonth)
      ) {
        const fileBaseName = this.fileService.getFileBaseName(filePath);
        const zipArchivePath = path.join(
          this.sensorDataJSONDir,
          fileBaseName + zipExtension,
        );
        const zipSourcePath = path.join(
          this.sensorDataJSONDir,
          fileBaseName + textExtension,
        );
        await this.fileService.archiveFile(zipArchivePath, zipSourcePath);
        const keyPrefix = `${new Date().getFullYear()}/${currentMonth}/${
          path.parse(zipArchivePath).base
        }`;
        const s3PutObject = {
          Bucket: this.configurationService.sensorS3Bucket().name,
          Key: keyPrefix,
          Body: fs.createReadStream(zipArchivePath),
        };
        await this.s3Service.uploadFile(zipArchivePath, s3PutObject);
        await this.fileService.deleteFile(zipArchivePath);
        await this.fileService.deleteFile(zipSourcePath);
      }
    }
    files = fs.readdirSync(path.join(this.sensorDataJSONDir));
    if (files.length === 0) {
      sensorDataFilePath = '';
    }
  }

  async handleSensorDataStoreProcess(
    sensorDataEntities: CreateSensorDataEntity[],
  ) {
    // sensorDataFilePath = await this.getCurrentSensorDataFilePath();
    // const content = prepareSensorDataEntityJSON(sensorDataEntities);

    // await this.fileService.appendContentToFile(sensorDataFilePath, content);

    await this.sensorDataService.insertSensorDataList(sensorDataEntities);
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

// function prepareSensorDataEntityJSON(
//   sensorDataEntities: CreateSensorDataEntity[],
// ): string {
//   let content = '';
//   for (const sensorEntity of sensorDataEntities) {
//     content += JSON.stringify(instanceToPlain(sensorEntity)) + '\n';
//   }

//   return content;
// }

function isDirEmpty(dirPath: string) {
  const count = fs.readdirSync(dirPath).length;
  return count < 1;
}

function getCurrentMonth(): string {
  return Months[new Date().getMonth()];
}

function getSensorDataStoredPath(): string {
  const stage = process.env.STAGE;
  let dir: string = '';

  if (stage === 'local') {
    dir = path.join(__dirname, './../../../temp');
  }

  if (stage === 'dev') {
    dir = '/home/growloc/sensor-iot-data';
    // dir = path.join(__dirname, './../../../temp');
  }

  if (stage === 'prod') {
    dir = '/opt/growloc/sensor-iot-data';
    // dir = path.join(__dirname, './../../../temp');
  }

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
  }

  return dir;
}

export function DevV1sensorParameterTransform(
  senParameterEvtDto: SqsMsgDto,
): SqsMsgDto {
  // INFO: currently hardware sending invalid values from the water temp parameter
  // Example if temperature is 30 degree, and then it's sending 3. To ignore it temporarily we are multiplying water temperature by 10
  const waterTempParameterId = 'PMWAT1A2B3C';
  const baraMatiWaterSensorId = 'sn35af6c0e';
  const isBaraMatiOrgWaterSensor = verifyBaraMatiOrg(
    senParameterEvtDto.organisation?.id,
  );

  const updatedEvents = senParameterEvtDto.events.map((evt) => {
    return {
      ...evt,
      payload: evt.payload.map((sensorDataPayload: SensorDataPayload) => {
        const updatedDataPayload = {
          ...sensorDataPayload,
          value: SensorParameterValueTransform(sensorDataPayload.value),
        };

        if (
          isBaraMatiOrgWaterSensor &&
          updatedDataPayload.sensorId === baraMatiWaterSensorId &&
          updatedDataPayload.parameter === waterTempParameterId
        ) {
          updatedDataPayload.value = SetPrecision(sensorDataPayload.value * 10);
        }

        return updatedDataPayload;
      }),
    };
  });

  return {
    ...senParameterEvtDto,
    events: updatedEvents,
  };
}

export function SensorParameterValueTransform(value: any) {
  if (!value) {
    return value;
  }

  if (typeof value !== 'number' && typeof value !== 'string') {
    return value;
  }

  const num = Number(value);
  if (!num) {
    return num === 0 ? num : value;
  }

  return num % 1 == 0 ? num : SetPrecision(num);
}

function verifyBaraMatiOrg(orgID: string): boolean {
  const kvkBaraMatiOrgProdId = 'or5c4b170e'; // kvk baramati organization id

  return orgID === kvkBaraMatiOrgProdId;
}

function isRecord(
  field: string | Record<string, string>,
): field is { type: string } {
  return typeof field === 'object' && field !== null;
}
