export interface AlertConfig {
    alertConfigId: string;
    organisationId: string;
    name: string;
    periodicity: number;
    periodicityUnit: string;
    conditions: any;
    isActive: boolean;
    channels : string[];
    subscribers: string[];
    createdBy: string;
    updatedBy: string;
    createdDate: string;
    updatedDate: string;
}

export interface Alert {
    alertId: string;
    alertConfigId: string;
    alertConfigName: string;
    organisationId: string;
    farmId: string;
    message: string;
    history: AlertHistory[];
    seen: boolean;
}

export interface AlertHistory {
    date: Date;
    currentValue: string;
}