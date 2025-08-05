import { NotificationService } from '@external/notification.service';
import { FarmService } from '@farm/farm.service';
import { Injectable } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { SensorService } from '@sensor/sensor.service';
import { LoggerService } from '@shared/logger/logger';
import { UserService } from '@user/user.service';
import { ActionType, NotificationChannel } from 'rule/const';
import { AlertConfigService } from 'rule/alert-config.service';
import { AlertVariableDTO } from 'rule/dto/alert.dto';
import { CreateAlertEntity } from 'rule/entity/alert.enitity';

import { AlertRepo } from 'rule/repo/alert.repo';
import { jsonRuleOperatorToSymbol } from 'rule/utils';
import { Rule } from 'rule/entity/rule.entity';
import { RuleService } from 'rule/rule.service';
import { NotificationActionConfig } from 'rule/entity/notification.action.entity';
import { RuleActionEventDTO } from 'rule/dto/rule.dto';
import { DeviceV2Service } from '@farm/device/device.v2.service';

@Injectable()
export class AlertService {
  private readonly logger = new LoggerService(AlertService.name);
  constructor(
    private alertRepo: AlertRepo,
    private alertConfigService: AlertConfigService,
    private notificationService: NotificationService,
    private userService: UserService,
    private eventEmitter: EventEmitter2,
    private farmService: FarmService,
    private sensorService: SensorService,
    private deviceService: DeviceV2Service,
    private ruleService: RuleService,
  ) {}

  async insertAlertConfig(data: CreateAlertEntity) {
    return this.alertRepo.insertAlert(data);
  }

  async getLatestAlertByAlertConfigId(alertConfigId: string) {
    return this.alertRepo.findLatestAlert({ alertConfigId });
  }

  async getAlertsByFarmId(
    farmId: string,
    skip: number,
    take: number,
    unreadFisrt: boolean,
  ) {
    return this.alertRepo.findAlerts(farmId, skip, take, unreadFisrt);
  }

  async getMessageVariables(
    rule: Rule,
    deviceName?: string,
  ): Promise<AlertVariableDTO> {
    const farm = await this.farmService.getFarm(rule.farmId as string);
    const polyhouse = farm.polyhouses.find(
      (polyhouse) => polyhouse.polyhouseId === rule.polyhouseId,
    );
    if (deviceName) {
      return {
        farmName: farm.name,
        polyhouseName: polyhouse?.name || '',
        currentValues: `${deviceName} is down`,
        conditionsString: `Device ${deviceName} is down`,
        alertName: rule.name,
      };
    }

    const rootCondition = rule?.conditions;
    const rootKey = Object.keys(rootCondition)[0];
    const conditions = rootCondition[rootKey];
    let currentValues = '';
    let conditionsString =
      conditions.length == 1 ? 'Condition ' : 'Conditions ';

    for (const [index, condition] of conditions.entries()) {
      const sensor = await this.sensorService.findSensorById(
        condition.params?.sensorId,
      );
      const parameter = sensor.parameters.find(
        (param) => param.parameterId === condition.params?.parameterId,
      );
      if (index === 0) {
        currentValues += `${parameter?.uiLabel} is ${parameter?.currentValue}`;
        conditionsString += `${
          parameter?.uiLabel
        } is ${jsonRuleOperatorToSymbol(condition.operator)} ${
          condition.value
        }`;
      } else {
        currentValues += `, ${parameter?.uiLabel} is ${parameter?.currentValue}`;
        conditionsString += ` ${rootKey === 'all' ? 'and' : 'or'} ${
          parameter?.uiLabel
        } is ${jsonRuleOperatorToSymbol(condition.operator)} ${
          condition.value
        }`;
      }
    }
    const currentTime = new Date();
    const readableTime = currentTime.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
    });
    conditionsString += ` ${
      conditions.length == 1 ? 'is' : 'are'
    } met at ${readableTime}`;
    return {
      farmName: farm.name,
      polyhouseName: polyhouse?.name || '',
      currentValues: currentValues,
      conditionsString: conditionsString,
      alertName: rule.name,
    };
  }
  @OnEvent(ActionType.NOTIFICATION)
  async handleAlertEvent(data: RuleActionEventDTO) {
    this.logger.Log('alert triggered', data);
    const { rule, action } = data;
    const config = action.config as NotificationActionConfig;
    let device;
    if (config.deviceId) {
      device = await this.deviceService.getDevice(config.deviceId as string);
    }
    const params = await this.getMessageVariables(rule, device?.deviceName);
    // let alerts = await this.getLatestAlertByAlertConfigId(rule.id);
    // let alert = alerts[0];
    // if (alert) {
    //   const latestRun = alert.history[alert.history.length - 1];
    //   const diff = new Date().getTime() - latestRun.date.getTime();
    //   const periodicityInSec = timeConversionToSeconds(
    //     rule.periodicity,
    //     rule.periodicityUnit,
    //   );
    //   const diffInSec = diff / 1000;
    //   if (diffInSec < periodicityInSec + 60) {
    //     const updateAlert: UpdateAlertEntity = {
    //       history: [
    //         ...alert.history,
    //         { date: new Date(), currentValue: params.currentValues },
    //       ],
    //       seen: false,
    //     };
    //     alert = await this.alertRepo.updateAlertById(alert.id, updateAlert);
    //   } else {
    //     const createAlertEntity =
    //       AlertMapper.fromAlertConfigToCreateAlertEntity(
    //         rule,
    //         params.conditionsString,
    //         params.currentValues,
    //       );
    //     alert = await this.alertRepo.insertAlert(createAlertEntity);
    //   }
    // } else {
    //   const createAlertEntity = AlertMapper.fromAlertConfigToCreateAlertEntity(
    //     rule,
    //     params.conditionsString,
    //     params.currentValues,
    //   );
    //   alert = await this.alertRepo.insertAlert(createAlertEntity);
    // }

    // this.logger.Log('Sending Alert', alert);
    // this.eventEmitter.emit(SEND_ALERT_NOTIFICATION, { alert });

    const users = await this.userService.getUsers(
      config.subscribers,
      rule.organisationId,
    );

    config.channels.includes(NotificationChannel.EMAIL) &&
      this.notificationService.handleEmailNotification(users, params);
    config.channels.includes(NotificationChannel.SMS) &&
      this.notificationService.handleSnsNotification(users, params);
    if (config.channels.includes(NotificationChannel.WHATSAPP)) {
      this.notificationService.handleWhatsAppNotification(users, params);
    }
  }
}
