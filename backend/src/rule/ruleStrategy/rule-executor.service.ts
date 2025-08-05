import { Injectable } from '@nestjs/common';
import { RuleStrategy } from 'rule/ruleStrategy/strategy.interface';
import { AlertConfigEntity } from 'rule/entity/alert.rule.entity';

@Injectable()
export class RuleExecutorService {
  private strategy: RuleStrategy;

  setStrategy(strategy: RuleStrategy) {
    this.strategy = strategy;
  }

  executeRule(alertRule: AlertConfigEntity, facts: any, eventEmitter: any) {
    this.strategy.execute(alertRule, facts, eventEmitter);
  }
}
