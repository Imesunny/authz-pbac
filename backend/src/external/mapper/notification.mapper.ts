import { FarmEntity } from '@farm/entity/farm.entity';
import { NotificationEvemtDto } from '@external/dto/notification.dto';
import { OrganisationEntity } from '@user/entity/user.entity';
import { AlertVariableDTO } from 'rule/dto/alert.dto';

export class NotificationMapper {
  static toNotificationMsg(
    farm: FarmEntity,
    org: OrganisationEntity,
    alertRule: NotificationEvemtDto,
  ) {
    return `Organisation: ${org.organisationName}, Farm : ${farm.name}, Msg: ${alertRule.event.params.message}`;
  }

  static toAlertNotificationTemplate(name: string, params: AlertVariableDTO) {
    return {
      template_name: 'alert_details',
      broadcast_name: 'alert_details',
      parameters: [
        {
          name: 'userName',
          value: name,
        },
        {
          name: 'alertName',
          value: params.alertName,
        },
        {
          name: 'farmName',
          value: params.farmName,
        },
        {
          name: 'polyhouseName',
          value: params.polyhouseName,
        },
        {
          name: 'currentValues',
          value: params.currentValues,
        },
        {
          name: 'conditions',
          value: params.conditionsString,
        },
      ],
    };
  }
}
