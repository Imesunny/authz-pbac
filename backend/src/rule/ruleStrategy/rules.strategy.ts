import { Engine } from 'json-rules-engine';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { JSON_RULE_EVENT } from '@shared/utils/event.constant';
import { AlertConfigEntity } from 'rule/entity/alert.rule.entity';
import { RuleStrategy } from 'rule/ruleStrategy/strategy.interface';

async function excuteJsonRule(
  alertRule: AlertConfigEntity,
  facts: any,
  eventEmitter: EventEmitter2,
): Promise<void> {
  const engine = new Engine();
  engine.addRule({
    conditions: alertRule.conditions,
    event: {
      type: 'alert',
      params: {
        ruleConfigId: alertRule.id,
      },
    },
  });

  engine.run(facts).then(({ events }) => {
    events.map((event) => {
      eventEmitter.emit(JSON_RULE_EVENT, {
        event: event,
        alertRule: alertRule,
        facts: facts,
      });
    });
  });
}

export class DeviceStatusRuleStrategy implements RuleStrategy {
  execute(
    alertRule: AlertConfigEntity,
    facts: any,
    eventEmitter: EventEmitter2,
  ): void {
    excuteJsonRule(alertRule, facts, eventEmitter);
  }
}

export class SensorRuleStrategy implements RuleStrategy {
  execute(
    alertRule: AlertConfigEntity,
    facts: any,
    eventEmitter: EventEmitter2,
  ): void {
    excuteJsonRule(alertRule, facts, eventEmitter);
  }
}

export class LifeCycleRuleStrategy implements RuleStrategy {
  execute(
    alertRule: AlertConfigEntity,
    facts: any,
    eventEmitter: EventEmitter2,
  ): void {
    excuteJsonRule(alertRule, facts, eventEmitter);
  }
}
