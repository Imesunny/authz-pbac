import { AlertVariableDTO } from './dto/alert.dto';
import { CreateAlertConfigDto } from './dto/alert.rule.dto';

export const jsonRuleOperatorToSymbol = (operator: string) => {
  switch (operator) {
    case 'greaterThan':
      return '>';
    case 'lessThan':
      return '<';
    default:
      return operator;
  }
};

export const messageTemplate =
  'Hi {{userName}},\nAlert {{alertName}} has been triggered for farm {{farmName}} in polyhouse {{polyhouseName}}.\n\nCurrent values : {{currentValues}}\n\n{{conditions}}\n\nThank you';

export const getAlertMessage = (userName: string, params: AlertVariableDTO) => {
  return messageTemplate
    .replace('{{userName}}', userName)
    .replace('{{alertName}}', params.alertName)
    .replace('{{farmName}}', params.farmName)
    .replace('{{polyhouseName}}', params.polyhouseName)
    .replace('{{currentValues}}', params.currentValues)
    .replace('{{conditions}}', params.conditionsString);
};

export const defaultSensorRules: {
  [key: string]: CreateAlertConfigDto;
} = {
  PMENV1A2B3F: {
    name: 'Deafult Temperature Rules',
    farmId: '',
    organisationId: '',
    channels: ['WHATSAPP', 'SMS', 'EMAIL'],
    conditions: {
      all: [
        {
          fact: '',
          operator: 'greaterThan',
          value: 13,
          params: {
            sensorId: '',
            parameterId: 'PMENV1A2B3F',
          },
        },
        {
          fact: '',
          operator: 'lessThan',
          value: 32,
          params: {
            sensorId: '',
            parameterId: 'PMENV1A2B3F',
          },
        },
      ],
    },
    isActive: false,
    polyhouseId: '',
    subscribers: [],
    periodicity: 1,
    periodicityUnit: 'HOURS',
  },
  PMHUMAHD25D: {
    name: 'Deafult Humidity Rules',
    farmId: '',
    organisationId: '',
    channels: ['WHATSAPP', 'SMS', 'EMAIL'],
    conditions: {
      all: [
        {
          fact: '',
          operator: 'greaterThan',
          value: 50,
          params: {
            sensorId: '',
            parameterId: 'PMHUMAHD25D',
          },
        },
        {
          fact: '',
          operator: 'lessThan',
          value: 90,
          params: {
            sensorId: '',
            parameterId: 'PMHUMAHD25D',
          },
        },
      ],
    },
    isActive: false,
    polyhouseId: '',
    subscribers: [],
    periodicity: 1,
    periodicityUnit: 'HOURS',
  },
  PMWAT1A2B3C: {
    name: 'Deafult Water Temp Rules',
    farmId: '',
    organisationId: '',
    channels: ['WHATSAPP', 'SMS', 'EMAIL'],
    conditions: {
      all: [
        {
          fact: '',
          operator: 'greaterThan',
          value: 16,
          params: {
            sensorId: '',
            parameterId: 'PMWAT1A2B3C',
          },
        },
        {
          fact: '',
          operator: 'lessThan',
          value: 30,
          params: {
            sensorId: '',
            parameterId: 'PMWAT1A2B3C',
          },
        },
      ],
    },
    isActive: false,
    polyhouseId: '',
    subscribers: [],
    periodicity: 1,
    periodicityUnit: 'HOURS',
  },
  PMELE1A2B3A: {
    name: 'Deafult EC Rules',
    farmId: '',
    organisationId: '',
    channels: ['WHATSAPP', 'SMS', 'EMAIL'],
    conditions: {
      all: [
        {
          fact: '',
          operator: 'greaterThan',
          value: 0.8,
          params: {
            sensorId: '',
            parameterId: 'PMELE1A2B3A',
          },
        },
        {
          fact: '',
          operator: 'lessThan',
          value: 2.0,
          params: {
            sensorId: '',
            parameterId: 'PMELE1A2B3A',
          },
        },
      ],
    },
    isActive: false,
    polyhouseId: '',
    subscribers: [],
    periodicity: 1,
    periodicityUnit: 'HOURS',
  },
  PMPH1A2B3C1: {
    name: 'Deafult PH Rules',
    farmId: '',
    organisationId: '',
    channels: ['WHATSAPP', 'SMS', 'EMAIL'],
    conditions: {
      all: [
        {
          fact: '',
          operator: 'greaterThan',
          value: 5,
          params: {
            sensorId: '',
            parameterId: 'PMPH1A2B3C1',
          },
        },
        {
          fact: '',
          operator: 'lessThan',
          value: 7.5,
          params: {
            sensorId: '',
            parameterId: 'PMPH1A2B3C1',
          },
        },
      ],
    },
    isActive: false,
    polyhouseId: '',
    subscribers: [],
    periodicity: 1,
    periodicityUnit: 'HOURS',
  },
};

export interface ConditionDTO {
  [key: string]: any;
}
