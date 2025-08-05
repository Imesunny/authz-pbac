import {
  Inject,
  Injectable,
  OnApplicationBootstrap,
  forwardRef,
} from '@nestjs/common';
import { RuleRepository } from './repo/rule.repo';
import { Rule, RuleDocument } from './entity/rule.entity';
import { Engine } from 'json-rules-engine';
import { LoggerService } from '@shared/logger/logger';
import { SensorService } from '@sensor/sensor.service';
import { UpdateRuleDTO } from './dto/rule.dto';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import {
  DEVICE_STATUS_CHANGED,
  SENSOR_EVENT_RECEIVED,
} from '@shared/utils/event.constant';
import {
  ParsedSensorData,
  ParsedSensorParam,
} from '@sensor/sensor-data/parsers/parser.strategy';
import { getMongoID, toId } from '@shared/database/mng-utils';
import { ActionType, DeviceStatus } from './const';
import { Cron } from '@nestjs/schedule';
import { DeviceConfigurationService } from '@farm/device/device.config.service.v2';
import { DeviceV2Service } from '@farm/device/device.v2.service';
import { DeviceV2Entity } from '@farm/entity/device.v2.entity';
import { RuleMapper } from './mapper/rule.mapper';
import { RequestContext } from '@shared/context/context.request';
import { PolyhouseService } from '@farm/polyhouse/polyhouse.service';
import { BadRequestHTTPException } from '@shared/error/error';
import { FarmMapper } from '@farm/mapper/farm.mapper';
import { NetworkDeviceStatus } from '@farm/dto/device.v2.dto';

@Injectable()
export class RuleService implements OnApplicationBootstrap {
  private readonly deviceLastUpdatedMap = new Map<
    string,
    { status: DeviceStatus; lastSeen: number }
  >();
  private readonly logger = new LoggerService(RuleService.name);
  constructor(
    private readonly ruleRepo: RuleRepository,
    private readonly configService: DeviceConfigurationService,
    @Inject(forwardRef(() => DeviceV2Service))
    private readonly deviceService: DeviceV2Service,
    private eventEmitter: EventEmitter2,
    private readonly polyhouseService: PolyhouseService,
    @Inject(forwardRef(() => SensorService))
    private readonly sensorService: SensorService,
    private readonly requestContext: RequestContext,
  ) {}
  async onApplicationBootstrap() {
    const onlineDevices = await this.deviceService.getOnlineDevices();
    for (const device of onlineDevices) {
      this.deviceLastUpdatedMap.set(device.id as string, {
        status: DeviceStatus.DEVICE_UP,
        lastSeen: Date.now(),
      });
    }
  }

  async createRule(data: Rule): Promise<RuleDocument> {
    await this.validateSensorsIfExistInPolyhouse(data);

    return this.ruleRepo.createRule(data);
  }

  async validateSensorsIfExistInPolyhouse(data: Rule) {
    const polyhouse = await this.polyhouseService.getPolyhouse(
      data.farmId,
      data.polyhouseId as string,
    );

    if (!polyhouse) {
      throw BadRequestHTTPException(
        `polyhouse with id ${data.polyhouseId} not found`,
      );
    }

    const conditions = RuleMapper.fromJSONRuleCondtionsToObjects(
      data.conditions,
    );
    const areaIds = FarmMapper.fromPolyhouseToAreaIdsInPolyhouse(polyhouse);

    for (const condition of conditions) {
      const sensor = await this.sensorService.findSensorById(
        condition.sensorId,
      );
      if (!sensor) {
        throw BadRequestHTTPException(
          `sensor with id ${condition.sensorId} not found`,
        );
      }

      if (!areaIds.includes(sensor.zoneId)) {
        throw BadRequestHTTPException(
          `sensor with id ${condition.sensorId} not found in polyhouse`,
        );
      }
    }
  }

  async updateRuleById(id: string, data: UpdateRuleDTO): Promise<RuleDocument> {
    return this.ruleRepo.updateRuleById(id, data);
  }

  async getRuleById(id: string): Promise<RuleDocument> {
    return this.ruleRepo.getRuleById(id);
  }

  async getRules(filter: Record<string, any>): Promise<RuleDocument[]> {
    return this.ruleRepo.getRules(filter);
  }

  async getDeviceDownRuleByDeviceId(deviceId: string): Promise<RuleDocument> {
    return this.ruleRepo.getDeviceDownRuleByDeviceId(deviceId);
  }
  async getRulesByFarmId(farmId: string): Promise<RuleDocument[]> {
    return this.ruleRepo.getRulesByFarmId(farmId);
  }

  async createDefaultDeviceDownRule(
    device: DeviceV2Entity,
  ): Promise<RuleDocument> {
    return this.ruleRepo.createRule(
      RuleMapper.toDefaultDeviceDownRule(
        device,
        this.requestContext.getUserId(),
      ),
    );
  }

  async deleteRuleById(id: string): Promise<RuleDocument> {
    return this.ruleRepo.deleteRuleById(id);
  }

  async prepareFacts(
    sensors: ParsedSensorParam[],
  ): Promise<Record<string, any>> {
    const facts: Record<string, any> = {};
    sensors.forEach((sensor) => {
      for (const param of sensor.params) {
        facts[`${sensor?.sensorId}${param.parameterId}`] = param.value;
      }
    });

    return facts;
  }

  generateEngines(ruleConfigs: RuleDocument[]): Engine[] {
    const engines: Engine[] = [];
    for (const config of ruleConfigs) {
      const rule = {
        conditions: config.conditions,
        event: {
          type: 'RULE_TRIGGERED',
          params: {
            ruleId: toId(config._id),
          },
        },
      };
      const engine = new Engine(new Array(rule), { allowUndefinedFacts: true });
      engines.push(engine);
    }

    return engines;
  }

  async processRuleEvent(rule: RuleDocument) {
    for (const action of rule.actions) {
      this.eventEmitter.emit(action.type, {
        action,
        rule,
      });
    }
  }

  @OnEvent(SENSOR_EVENT_RECEIVED)
  async handleSensorData(sensorData: ParsedSensorData) {
    let device;
    if (sensorData.devEUI) {
      device = await this.deviceService.getDeviceByDevEUI(
        sensorData.devEUI as string,
      );
    }

    if (device) {
      const deviceStatus = device.networkDevice?.status;
      if (deviceStatus === NetworkDeviceStatus.OFFLINE || !deviceStatus) {
        const updatedDevice = await this.deviceService.updateDeviceStatus(
          getMongoID(device._id),
          NetworkDeviceStatus.ONLINE,
        );
        if (updatedDevice) {
          this.eventEmitter.emit(DEVICE_STATUS_CHANGED, {
            deviceId: getMongoID(device._id),
            device: updatedDevice,
          });
        }
      }
      this.deviceLastUpdatedMap.set(getMongoID(device._id) as string, {
        status: DeviceStatus.DEVICE_UP,
        lastSeen: Date.now(),
      });
    }

    const sensors = sensorData.sensors.map((sensor) => sensor.sensorId);
    const rules = await this.getRules({
      sensors: { $in: sensors },
      isActive: true,
    });
    const facts = await this.prepareFacts(sensorData.sensors);
    const engines = this.generateEngines(rules);
    engines.forEach(async (engine) => {
      const { events } = await engine.run(facts);
      if (events.length > 0) {
        this.logger.Log('Rule triggered: ' + JSON.stringify(events[0]));
        const rule = rules.find(
          (r) => toId(r._id) === events[0]?.params?.ruleId,
        );
        if (rule) {
          this.processRuleEvent(rule);
        }
      }
    });
  }

  @Cron('* * * * *')
  async checkDeviceStatus() {
    let uplinkInterval = 10 * 60000;
    const currentTime = Date.now();
    this.deviceLastUpdatedMap.forEach(async (value, key) => {
      try {
        const config = await this.configService.getDeviceConfig(key);
        if (config) {
          uplinkInterval = config?.preferences?.intervalTime * 60000;
        }

        if (
          currentTime - value.lastSeen > uplinkInterval + 2 * 60000 &&
          value.status === DeviceStatus.DEVICE_UP
        ) {
          this.deviceLastUpdatedMap.set(key, {
            status: DeviceStatus.DEVICE_DOWN,
            lastSeen: this.deviceLastUpdatedMap.get(key)?.lastSeen as number,
          });

          this.logger.Log('device down: ' + key);

          const deviceDownRule = await this.getDeviceDownRuleByDeviceId(key);
          if (deviceDownRule && deviceDownRule.isActive)
            this.eventEmitter.emit(ActionType.NOTIFICATION, {
              rule: deviceDownRule,
              action: deviceDownRule.actions[0],
            });

          const updatedDevice = await this.deviceService.updateDeviceStatus(
            key,
            NetworkDeviceStatus.OFFLINE,
          );
          if (updatedDevice) {
            this.eventEmitter.emit(DEVICE_STATUS_CHANGED, {
              deviceId: key,
              device: updatedDevice,
            });
          }
        }
      } catch (error) {
        this.logger.Error(
          `Error checking device status for ${key}: ${error.message}`,
        );
      }
    });
  }
}
