import { AlertHistoryEntity } from 'rule/entity/alert.enitity';

export class AlertDto {
  id: string;
  organisationId: string;
  farmId: string;
  alertConfigId: string;
  alertConfigName: string;
  message: string;
  history: AlertHistoryEntity[];
}

export class AlertVariableDTO {
  farmName: string;
  polyhouseName: string;
  currentValues: string;
  conditionsString: string;
  alertName: string;
}

export class AlertResponseDTO {
  total: number;
  alerts: AlertDto[];
}
