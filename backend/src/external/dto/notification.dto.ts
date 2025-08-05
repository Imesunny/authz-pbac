import { RuleEventDto } from 'rule/dto/alert.rule.dto';
import { AlertConfigEntity } from 'rule/entity/alert.rule.entity';

export class NotificationEvemtDto {
  alertRule: AlertConfigEntity;
  event: RuleEventDto;
  facts: any;
}
