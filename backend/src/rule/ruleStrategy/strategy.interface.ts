import { AlertConfigEntity } from 'rule/entity/alert.rule.entity';

export interface RuleStrategy {
  execute(alertRule: AlertConfigEntity, facts: any, eventEmitter: any): void;
}
