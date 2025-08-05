export class AlertEntity {
  id: string;
  organisationId: string;
  farmId: string;
  alertConfigId: string;
  alertConfigName: string;
  message: string;
  history: AlertHistoryEntity[];
}

export class CreateAlertEntity {
  organisationId?: string;
  farmId: string;
  alertConfigId: string;
  alertConfigName: string;
  message: string;
  history: AlertHistoryEntity[];
}

export class AlertHistoryEntity {
  date: Date;
  currentValue: string;
}
export class UpdateAlertEntity {
  history?: AlertHistoryEntity[];
  seen?: boolean;
}
