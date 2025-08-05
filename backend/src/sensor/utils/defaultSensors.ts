import { ParameterDataType } from '@sensor/dto/parameter.dto';

export const defaultSensors = {
  Temperature: {
    sensorComponent: 'Environment Temperature',
    version: 'Farm dependant',
    iotDeviceVersion: 'v1',
    provider: 'Softhard',
    category: 'Environment Sensor',
    zoneId: null,
    isManual: true,
    parameters: [
      {
        parameterId: 'PMENV1A2B3F',
        uiLabel: 'Temperature',
        visiblity: 'USER',
        description: 'To measure the temperature inside the farm polyhouse',
        defaultValue: '24',
        minValue: '0',
        maxValue: '100',
        setting: null,
        isWriteable: false,
        isSchedule: false,
        isGraph: true,
        unit: 'Celcius',
        readDataType: ParameterDataType.Integer,
        writeDataType: ParameterDataType.Integer,
      },
    ],
  },
  Humidity: {
    deviceId: null,
    sensorComponent: 'Humidity',
    version: 'Farm dependant',
    iotDeviceVersion: 'v1',
    provider: 'Softhard',
    category: 'Environment Sensor',
    zoneId: null,
    isManual: true,
    parameters: [
      {
        parameterId: 'PMHUMAHD25D',
        uiLabel: 'Humidity',
        visiblity: 'USER',
        description: 'To read himidity level inside a farm',
        defaultValue: '40',
        minValue: '10',
        maxValue: '100',
        isWriteable: false,
        isSchedule: false,
        isGraph: true,
        unit: 'Percentage',
        readDataType: ParameterDataType.Integer,
        writeDataType: ParameterDataType.Integer,
      },
    ],
  },
  Water_Temperature: {
    sensorComponent: 'Water temperature',
    version: 'Farm dependant',
    iotDeviceVersion: 'v1',
    provider: 'Softhard',
    category: 'Water sensor',
    zoneId: null,
    isManual: true,
    parameters: [
      {
        parameterId: 'PMWAT1A2B3C',
        uiLabel: 'Water Temp',
        visiblity: 'USER',
        description: 'To measure the temperature of water in the tank',
        defaultValue: '24',
        minValue: '0',
        maxValue: '100',
        isWriteable: false,
        isSchedule: false,
        schedule: null,
        isGraph: true,
        unit: 'Celcius',
        readDataType: ParameterDataType.Integer,
        writeDataType: ParameterDataType.Integer,
      },
    ],
  },
  EC: {
    deviceId: null,
    sensorComponent: 'Electrical conductivity/TDS',
    version: 'Farm dependant',
    iotDeviceVersion: 'v1',
    provider: 'Embark',
    category: 'Water sensor',
    zoneId: null,
    isManual: true,
    parameters: [
      {
        parameterId: 'PMELE1A2B3A',
        uiLabel: 'EC',
        visiblity: 'USER',
        description:
          'To read EC of the water to be supplied for irrigation and in turn measure nutrient content of the water',
        defaultValue: '1400',
        minValue: '0',
        maxValue: '5000',
        isWriteable: true,
        isSchedule: false,
        isGraph: true,
        unit: 'mS/m',
        readDataType: ParameterDataType.Integer,
        writeDataType: ParameterDataType.Integer,
      },
    ],
  },

  PH: {
    deviceId: null,
    sensorComponent: 'PH',
    version: 'Farm dependant',
    iotDeviceVersion: 'v1',
    provider: 'Embark',
    category: 'Water sensor',
    zoneId: null,
    isManual: true,
    parameters: [
      {
        parameterId: 'PMPH1A2B3C1',
        uiLabel: 'PH',
        visiblity: 'USER',
        description: 'To read PH of the water to be supplied for irrigation',
        defaultValue: '6',
        minValue: '0',
        maxValue: '14',
        isWriteable: true,
        isSchedule: false,
        isGraph: true,
        unit: null,
        readDataType: ParameterDataType.Integer,
        writeDataType: ParameterDataType.Object,
      },
    ],
  },
};

export const getSensorDetails = (key: string | null) => {
  switch (key) {
    case 'Temperature':
      return defaultSensors.Temperature;
    case 'Humidity':
      return defaultSensors.Humidity;
    case 'Water_Temperature':
      return defaultSensors.Water_Temperature;
    case 'EC':
      return defaultSensors.EC;
    case 'PH':
      return defaultSensors.PH;
    default:
      return null;
  }
};
