import { Inject, Injectable, forwardRef } from '@nestjs/common';
import {
  AlertConfigEntity,
  CreateAlertConfigEntity,
  CreateNotificationLogsEntity,
  UpdateAlertRuleEntity,
  NotificationLogsEntity,
} from 'rule/entity/alert.rule.entity';
import { Engine } from 'json-rules-engine';
import { SensorService } from '@sensor/sensor.service';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { timeConversion } from '@shared/utils/timeConversion';
import {
  ALERT_TRIGGERED,
  DEVICE_STATUS_DOWN,
  DEVICE_STATUS_UP,
} from '@shared/utils/event.constant';
import { LoggerService } from '@shared/logger/logger';
import { DeviceStatusEventData } from '@sse/dto/sensor.data.dto';
import { AlertRuleMapper } from './mapper/alert.rule.mapper';
import { DeviceStatus } from './const';
import { AlertRuleRepo } from './repo/alert.rule.repo';

@Injectable()
export class AlertConfigService {
  private factsbyOrg = new Map<string, { [key: string]: any }>();
  private alertConfigEngineMap = new Map<string, Engine>();
  private alertConfigs = new Map<string, AlertConfigEntity>();
  private readonly logger = new LoggerService(AlertConfigService.name);

  constructor(
    private readonly alertRuleRepo: AlertRuleRepo,
    @Inject(forwardRef(() => SensorService))
    private readonly senosorService: SensorService,
    private eventEmitter: EventEmitter2,
  ) {}

  async addAlertConfig(
    alertRule: CreateAlertConfigEntity,
  ): Promise<AlertConfigEntity> {
    const alert = await this.alertRuleRepo.insertAlertConfig(alertRule);
    this.insertEngineToMap(alert);
    return alert;
  }

  async addDeviceDownAlertConfig(
    farmId: string,
    organisationId: string,
    deviceId: string,
    userId: string,
  ): Promise<AlertConfigEntity> {
    const deviceDownAlertConfig = AlertRuleMapper.toDeviceDownAlertConfig(
      farmId,
      organisationId,
      deviceId,
      userId,
    );
    const alert = await this.alertRuleRepo.insertAlertConfig(
      deviceDownAlertConfig,
    );
    this.insertEngineToMap(alert);
    return alert;
  }
  async getAllAlertConfig(): Promise<AlertConfigEntity[]> {
    return this.alertRuleRepo.getAllAlertConfig();
  }

  async getAlertConfigById(alertConfigId: string): Promise<AlertConfigEntity> {
    return this.alertRuleRepo.getAlertConfigById(alertConfigId);
  }
  async getAllAlertRuleOfFarm(
    resourceId: string,
  ): Promise<AlertConfigEntity[]> {
    return this.alertRuleRepo.getFarmAlertRules(resourceId);
  }

  async UpdateAlertRule(
    ruleId: string,
    alertRule: UpdateAlertRuleEntity,
  ): Promise<AlertConfigEntity> {
    const config = await this.alertRuleRepo.updatetAlertRule(ruleId, alertRule);
    this.insertEngineToMap(config);
    return config;
  }

  async deleteAlertConfig(alertConfigId: string): Promise<AlertConfigEntity> {
    return this.alertRuleRepo.deleteAlertConfig(alertConfigId);
  }

  async clearNotificationLogs(ruleId: string): Promise<void> {
    this.alertRuleRepo.clearNotificationLogs(ruleId);
  }

  async addNotificationLogs(
    notification: CreateNotificationLogsEntity,
  ): Promise<NotificationLogsEntity> {
    return this.alertRuleRepo.addNotificationLogs(notification);
  }

  async getNotificationLogs(
    entityId: string,
  ): Promise<NotificationLogsEntity[]> {
    return this.alertRuleRepo.getNotificationLogs(entityId);
  }

  insertEngineToMap(alertConfig: AlertConfigEntity) {
    const rule = {
      conditions: alertConfig.conditions,
      event: {
        type: 'alert',
        params: {
          alertConfigId: alertConfig.id,
        },
      },
    };
    const engine = new Engine(new Array(rule), { allowUndefinedFacts: true });
    this.alertConfigEngineMap.set(alertConfig.id, engine);
    this.alertConfigs.set(alertConfig.id, alertConfig);
  }

  removeEngineFromMap(alertConfigId: string) {
    this.alertConfigEngineMap.delete(alertConfigId);
    this.alertConfigs.delete(alertConfigId);
  }
  async executeRules() {
    this.alertConfigs.forEach(async (config) => {
      this.logger.Log(
        'executing rules for alert config: ' + JSON.stringify(config),
      );
      if (!config.latestRun) {
        config.latestRun = new Date();
      } else {
        const diff = new Date().getTime() - config.latestRun.getTime();
        const periodicity = timeConversion(
          config.periodicity,
          config.periodicityUnit,
        );
        if (diff < periodicity) {
          return;
        }
      }
      const engine = this.alertConfigEngineMap.get(config.id);
      if (engine && config.isActive) {
        const facts = this.factsbyOrg.get(config.organisationId)
          ? this.factsbyOrg.get(config.organisationId)
          : {};
        const { events } = await engine.run(facts);
        if (events.length > 0)
          this.eventEmitter.emit(ALERT_TRIGGERED, events[0]);
      }
    });
  }

  async generateFacts() {
    const sensors = await this.senosorService.findAllSensors();
    sensors.forEach((sensor) => {
      if (this.factsbyOrg.has(sensor.organisationId)) {
        const facts = this.factsbyOrg.get(sensor.organisationId);
        if (facts) {
          sensor.parameters.forEach((parameter) => {
            const value = parameter.currentValue;
            if (parameter.isGraph)
              facts[sensor.sensorId + parameter.parameterId] = !isNaN(
                parseFloat(value),
              )
                ? parseFloat(value)
                : value;
          });
        }
      } else {
        const fact: { [key: string]: any } = {};
        sensor.parameters.forEach((parameter) => {
          const value = parameter.currentValue;
          fact[sensor.sensorId + parameter.parameterId] = !isNaN(
            parseFloat(value),
          )
            ? parseFloat(value)
            : value;
        });
        this.factsbyOrg.set(sensor.organisationId, fact);
      }
    });
  }

  async generateEngines() {
    const ruleConfigs = await this.getAllAlertConfig();
    ruleConfigs.forEach((config) => {
      this.insertEngineToMap(config);
    });
  }

  // async onApplicationBootstrap() {
  //   const tenMinutes = 60 * 1000;
  //   await this.generateFacts();
  //   await this.generateEngines();
  //   await this.executeRules();
  //   setInterval(() => this.executeRules(), tenMinutes);
  // }

  // @OnEvent(SENSOR_EVENT_RECEIVED)
  // async handleSensorDataEvent(data: SqsMsgDto) {
  //   const facts = this.factsbyOrg.get(data.organisation.id);
  //   if (facts) {
  //     const events = data.events;
  //     for (const event of events) {
  //       for (const payload of event.payload) {
  //         facts[data?.sensor?.id + payload.parameter] = payload.value;
  //       }
  //     }
  //   }
  // }

  @OnEvent(DEVICE_STATUS_DOWN)
  async handleDeviceDownEvent(data: DeviceStatusEventData) {
    const facts = this.factsbyOrg.get(data.organisationId);
    if (facts) {
      facts[data.deviceId] = DeviceStatus.DEVICE_DOWN;
    }
  }

  @OnEvent(DEVICE_STATUS_UP)
  async handleDeviceUpEvent(data: DeviceStatusEventData) {
    const facts = this.factsbyOrg.get(data.organisationId);
    if (facts) {
      facts[data.deviceId] = DeviceStatus.DEVICE_UP;
    }
  }
}
