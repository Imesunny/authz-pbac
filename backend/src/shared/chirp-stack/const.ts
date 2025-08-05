import { DeviceType } from '@farm/dto/device.v2.dto';

export const ChirpStackEndpoints = {
  deviceList: '/devices?applicationID=1&limit=10',
  device: '/devices/',
};

export const chirpStackAPI = {
  ORGANIZATION: '/organizations',
  SERVICE_PROFILE: '/service-profiles',
  DEVICE_PROFILE: '/device-profiles',
  APPLICATION: '/applications',
  DEVICE: '/devices',
  GATEWAY: '/gateways',
};

export const defaultServiceProfile = {
  NAME: 'Growloc_service',
  NETWORK_SERVER_ID: '1',
  ADD_GATEWAY_METADATA: true,
  NW_GEO_LOCATE: true,
};

export const defaultDosingDevProfile = {
  NAME: DeviceType.CONTROLLER_DOSING_UNIT,
  NETWORK_SERVER_ID: '1',
  MAC_VERSION: '1.0.3',
  REG_PARAMS_REVISION: 'RP002-1.0.1',
  ADDR_ALGORITHM_ID: 'default',
  MAX_EIRP: 14,
  UPLINK_INTERVAL: '5s',
};

export const defaultStandAloneDevProfile = {
  NAME: DeviceType.CLIMATE_SOIL_NODE,
  NETWORK_SERVER_ID: '1',
  MAC_VERSION: '1.0.3',
  REG_PARAMS_REVISION: 'RP002-1.0.1',
  ADDR_ALGORITHM_ID: 'default',
  MAX_EIRP: 14,
  UPLINK_INTERVAL: '5s',
};

export const defaultApplication = {
  NAME: 'Growloc',
  DESCRIPTION: 'Growloc Application',
};

export enum MarshalerType {
  JSON = 'JSON',
  PROTOBUF = 'Protocol Buffers',
}

export const defaultGateway = {
  NAME: 'Growloc_gateway',
  DESCRIPTION: 'Growloc gateway',
  GATEWAY_PROFILE_ID: 'dbe676dc-fcda-4de6-af0a-ebb1280e9af9',
  NETWORK_SERVER_ID: '1',
};
