import { ConditionDTO } from 'rule/dto/alert.rule.dto';

export class RuleEventPrams {
  message: string;
}

export class RuleEvent {
  type: string;
  params: RuleEventPrams;
}

export class AlertConfigEntity {
  id: string;
  name: string;
  periodicity: number;
  periodicityUnit: string;
  channels: string[];
  isActive: boolean;
  farmId: string;
  organisationId: string;
  polyhouseId: string;
  conditions: any;
  type: string;
  subscribers: string[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
  lastNotificationSent: Date;
  latestRun: Date;
}

export class CreateAlertConfigEntity {
  name: string;
  farmId: string;
  organisationId: string;
  periodicity: number;
  periodicityUnit: string;
  channels: string[];
  conditions: ConditionDTO;
  type?: string;
  isActive: boolean;
  polyhouseId: string;
  subscribers: string[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class UpdateAlertRuleEntity {
  name?: string;
  description?: string;
  lastNotificationSent?: Date;
  resourceId?: string;
  farmId?: string;
  organisationId?: string;
  channels?: string[];
  entityId?: string;
  conditions?: ConditionDTO;
  type?: string;
  event?: RuleEvent;
  subscribers?: string[];
  createdBy?: string;
  updatedBy?: string;
  createdDate?: Date;
  updatedDate?: Date;
}

export class NotificationLogsEntity {
  id: string;
  organisationId: string;
  farmId: string;
  ruleId: string;
  entityId: string;
  message: string;
  facts: any;
  createdDate: Date;
}

export class CreateNotificationLogsEntity {
  organisationId: string;
  farmId: string;
  ruleId: string;
  entityId: string;
  message: string;
  facts: any;
  createdDate: Date;
}
