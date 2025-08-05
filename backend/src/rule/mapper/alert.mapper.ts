import { AlertDto, AlertResponseDTO } from 'rule/dto/alert.dto';
import { AlertEntity, CreateAlertEntity } from 'rule/entity/alert.enitity';
import { AlertConfigEntity } from 'rule/entity/alert.rule.entity';

export class AlertMapper {
  static fromAlertConfigToCreateAlertEntity(
    alertConfig: AlertConfigEntity,
    message: string,
    currentValues: string,
  ): CreateAlertEntity {
    return {
      organisationId: alertConfig.organisationId,
      farmId: alertConfig.farmId,
      alertConfigId: alertConfig.id,
      alertConfigName: alertConfig.name,
      message: message,
      history: [
        {
          date: new Date(),
          currentValue: currentValues,
        },
      ],
    };
  }

  static toAlertDTO(alert: AlertEntity): AlertDto {
    return {
      ...alert,
      alertConfigId: alert.alertConfigId,
      alertConfigName: alert.alertConfigName,
    };
  }
  static toAlertResponseDTO(alerts: {
    total: number;
    alerts: AlertEntity[];
  }): AlertResponseDTO {
    return {
      total: alerts.total,
      alerts: alerts.alerts.map((alert) => this.toAlertDTO(alert)),
    };
  }
}
