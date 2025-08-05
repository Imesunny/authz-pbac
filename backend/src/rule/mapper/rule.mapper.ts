import { DeviceV2Entity } from '@farm/entity/device.v2.entity';
import { toId } from '@shared/database/mng-utils';
import { config } from 'process';
import { ActionType, NotificationChannel } from 'rule/const';

import {
  ActionDTO,
  AutomationActionConfigDTO,
  ConditionDTO,
  CreateActionDTO,
  CreateAutomationActionConfigDTO,
  CreateNotificationActionConfigDTO,
  CreateRuleDTO,
  NotificationActionConfigDTO,
  RuleDTO,
} from 'rule/dto/rule.dto';
import { Action } from 'rule/entity/action.enitity';
import {
  AutomationAction,
  AutomationActionConfig,
} from 'rule/entity/automation.action.entity';
import {
  NotificationAction,
  NotificationActionConfig,
} from 'rule/entity/notification.action.entity';
import { Rule, RuleDocument } from 'rule/entity/rule.entity';

export class RuleMapper {
  static fromCreateRuleDtoToRuleEntity(
    createRuleDto: CreateRuleDTO,
    farmId: string,
  ): Rule {
    const rule = new Rule();

    rule.name = createRuleDto.name;
    rule.farmId = farmId;
    rule.polyhouseId = createRuleDto.polyhouseId;
    rule.conditions = createRuleDto.conditions;
    rule.isActive = createRuleDto.isActive;

    rule.actions = createRuleDto.actions.map((actionDto: CreateActionDTO) => {
      const action = new Action();
      action.type = actionDto.type;
      action.isActive = actionDto.isActive;

      if (actionDto.type === ActionType.AUTOMATION) {
        const automationConfig = new AutomationActionConfig();
        const config = actionDto.config as CreateAutomationActionConfigDTO;

        automationConfig.controlId = config.controlId;
        automationConfig.duration = config.duration;
        automationConfig.isOn = config.isOn;
        action.config = automationConfig;
      } else if (actionDto.type === ActionType.NOTIFICATION) {
        const notificationConfig = new NotificationActionConfig();
        const config = actionDto.config as CreateNotificationActionConfigDTO;

        notificationConfig.channels = config.channels;
        notificationConfig.subscribers = config.subscribers;
        notificationConfig.periodicity = config.periodicity;

        action.config = notificationConfig;
      }

      return action;
    });

    const conditions = createRuleDto.conditions;
    const rootKey = Object.keys(conditions)[0];

    const conditionsInJSONRuleForm = conditions[rootKey];
    const sensors = conditionsInJSONRuleForm?.map(
      (condition: any) => condition?.params?.sensorId,
    );

    rule.sensors = sensors;

    return rule;
  }

  static fromRuleEntityToRuleDto(rule: RuleDocument): RuleDTO {
    const ruleDto = new RuleDTO();
    ruleDto.ruleId = toId(rule._id);
    ruleDto.name = rule.name;
    ruleDto.farmId = rule.farmId;
    ruleDto.organisationId = rule.organisationId;
    ruleDto.polyhouseId = rule.polyhouseId;
    ruleDto.conditions = rule.conditions;
    ruleDto.isActive = rule.isActive;

    ruleDto.actions = rule.actions?.map((action: Action) => {
      const actionDto = new ActionDTO();
      actionDto.type = action.type;
      actionDto.isActive = action.isActive;

      if (action.type === ActionType.AUTOMATION) {
        const automationAction = action as AutomationAction;
        const config = new AutomationActionConfigDTO();

        config.controlId = automationAction.config?.controlId;
        config.duration = automationAction.config?.duration;
        config.isOn = automationAction.config?.isOn;

        actionDto.config = config;
      } else if (action.type === ActionType.NOTIFICATION) {
        const notificationAction = action as NotificationAction;
        const config = new NotificationActionConfigDTO();

        config.channels = notificationAction.config?.channels;
        config.subscribers = notificationAction.config?.subscribers;
        config.periodicity = notificationAction.config?.periodicity;

        actionDto.config = config;
      }

      return actionDto;
    });

    return ruleDto;
  }

  static toDefaultDeviceDownRule(device: DeviceV2Entity, userId: string): Rule {
    const rule = new Rule();
    rule.name = `Device Down Rule for ${device.deviceName}`;
    rule.farmId = device.location.farmId;
    rule.organisationId = device.organisationId;
    rule.polyhouseId = device.location.zoneId;
    rule.conditions = {};
    rule.isActive = true;
    rule.actions = [
      {
        type: ActionType.NOTIFICATION,
        isActive: true,
        config: {
          deviceId: toId(device._id),
          channels: [NotificationChannel.WHATSAPP],
          subscribers: [userId],
          periodicity: 10,
        },
      },
    ];

    return rule;
  }

  static fromJSONRuleCondtionsToObjects(
    conditions: Record<string, any>,
  ): ConditionDTO[] {
    const rootKey = Object.keys(conditions)[0];
    const conditionsInJSONRuleForm = conditions[rootKey];
    const conditionsArray = conditionsInJSONRuleForm?.map((condition: any) => {
      return {
        sensorId: condition?.params?.sensorId,
        parameterId: condition?.params?.parameterId,
        value: condition?.params?.value,
        operator: condition?.params?.operator,
      };
    });

    return conditionsArray;
  }
}
