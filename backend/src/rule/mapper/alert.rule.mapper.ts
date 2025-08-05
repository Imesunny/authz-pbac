import {
  AlertConfigEntity,
  CreateAlertConfigEntity,
  NotificationLogsEntity,
} from 'rule/entity/alert.rule.entity';
import {
  CreateAlertConfigDto,
  UpdateAlertConfigDto,
} from 'rule/dto/alert.rule.dto';
import { ReqUser } from '@auth/dto/login.auth.dto';
import {
  DEVICE_DOWN_CONFIG_NAME,
  AlertConfigType,
  DeviceStatus,
  NotificationChannel,
  PeriodicityUnit,
} from 'rule/const';

export class AlertRuleMapper {
  static toCreateAlertConfig(
    alertConfig: CreateAlertConfigDto,
    userId: string,
    organisationId: string,
  ) {
    return {
      ...alertConfig,
      organisationId: organisationId,
      createdBy: userId,
      updatedBy: userId,
      createdDate: new Date(),
      updatedDate: new Date(),
    };
  }

  static toDeviceDownAlertConfig(
    farmId: string,
    organisationId: string,
    deviceId: string,
    userId: string,
  ): CreateAlertConfigEntity {
    return {
      name: DEVICE_DOWN_CONFIG_NAME,
      organisationId: organisationId,
      farmId: farmId,
      conditions: {
        any: [
          {
            fact: deviceId,
            operator: 'equal',
            value: DeviceStatus.DEVICE_DOWN,
          },
        ],
      },
      isActive: true,
      channels: [
        NotificationChannel.WHATSAPP,
        NotificationChannel.SMS,
        NotificationChannel.EMAIL,
      ],
      type: AlertConfigType.DEVICE_STATUS,
      subscribers: [userId],
      periodicity: 2,
      periodicityUnit: PeriodicityUnit.MINUTES,
      polyhouseId: '',
      createdBy: userId,
      updatedBy: userId,
      createdDate: new Date(),
      updatedDate: new Date(),
    };
  }

  static toUpdateAlertRule(alertRule: UpdateAlertConfigDto, user: ReqUser) {
    return {
      ...alertRule,
      updatedBy: user.idUser,
      updatedDate: new Date(),
    };
  }

  static toAlertRuleResponse(alertRule: AlertConfigEntity) {
    return {
      ...alertRule,
      alertConfigId: alertRule.id,
    };
  }

  static toNotificationLogsResponse(notifications: NotificationLogsEntity) {
    return {
      ...notifications,
    };
  }

  static toCreateNotificationLogs(
    notifications: AlertConfigEntity,
    msg: string,
    facts: any,
  ) {
    return {
      organisationId: notifications.organisationId,
      farmId: notifications.farmId,
      message: msg,
      facts: facts,
      createdDate: new Date(),
    };
  }
}
