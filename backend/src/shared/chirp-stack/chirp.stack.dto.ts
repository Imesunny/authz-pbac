import { ControlDocument } from '@farm/entity/controls.entity';
import { DeviceConfiguration } from '@farm/entity/device.config.entity.v2';

export class LoraWanNetworkDevice {
  device: DeviceDto;
  lastSeenAt: string | null;
  deviceStatusBattery: number;
  deviceStatusMargin: number;
  location: any | null;
}

class DeviceDto {
  devEUI: string;
  name: string;
  applicationID: string;
  description: string;
  deviceProfileID: string;
  skipFCntCheck: boolean;
  referenceAltitude: number;
  variables: Record<string, any>;
  tags: Record<string, any>;
  isDisabled: boolean;
}

export class DosingOperateRelay {
  deviceId: string;
  cmdType: string;
  cmdId: string;
  relayAddress: string;
  relayValue: string;
}

export class NodeRTCTime {
  deviceId: string;
  cmdType: string;
  cmdId: string;
  epochTime: string;
}

export class NodeUplinkIntervalTime {
  deviceId: string;
  cmdType: string;
  cmdId: string;
  uplinkIntervalTime: string;
}

export class DoseECSetting {
  deviceId: string;
  cmdType: string;
  cmdId: string;
  ecdoseTime: string;
  ecdoseInterval: string;
}

export class DosePHSetting {
  deviceId: string;
  cmdType: string;
  cmdId: string;
  phdoseTime: string;
  phdoseInterval: string;
}

export class DoseECAndPHSetting {
  deviceId: string;
  cmdType: string;
  cmdId: string;
  ecValueSet: string;
  phValueSet: string;
}

export class DoseAlarmSetting {
  deviceId: string;
  cmdType: string;
  cmdId: string;
  max_ec: string;
  min_ec: string;
  max_ph: string;
  min_ph: string;
}

export class DoseRTCTime {
  deviceId: string;
  cmdType: string;
  cmdId: string;
  epochTime: string;
}

export class DoseIntervalTime {
  deviceId: string;
  cmdType: string;
  cmdId: string;
  uplinkIntervalTime: string;
}

export class DeviceQueueItemPayload {
  deviceQueueItem: DeviceQueuePayload;
}

export class DeviceQueuePayload {
  data: string;
  fPort: number;
  confirmed: boolean;
  devEUI: string;
}

export class DeviceQueueItemDTO {
  payload: DeviceQueuePayload;
  control?: ControlDocument;
  config?: DeviceConfiguration;
}
export class CreateChirpStackOrgDTO {
  organization: ChirpstackOrgDTO;
}

export class ChirpstackOrgDTO {
  name: string;
  canHaveGateways: boolean;
  displayName: string;
}

export class CreateServiceProfileDTO {
  name: string;
  networkServerID: string;
  addGWMetaData: boolean;
  nwkGeoLoc: boolean;
  organizationID: string;
}

export class CreateServiceProfileRequestDTO {
  serviceProfile: CreateServiceProfileDTO;
}

export class CreateDeviceProfileDTO {
  name: string;
  networkServerID: string;
  macVersion: string;
  regParamsRevision: string;
  adrAlgorithmID: string;
  maxEIRP: number;
  uplinkInterval: string;
  organizationID: string;
  supportsJoin: boolean;
}

export class CreateDeviceProfileRequestDTO {
  deviceProfile: CreateDeviceProfileDTO;
}

export class CreateEntityResponseDTO {
  id: string;
}

export class CreateApplicationDTO {
  serviceProfileID: string;
  name: string;
  description: string;
  organizationID: string;
}

export class CreateApplicationRequestDTO {
  application: CreateApplicationDTO;
}

export class CreateDeviceDTO {
  name: string;
  description: string;
  devEUI: string;
  deviceProfileID: string;
  skipFCntCheck: boolean;
  applicationID: string;
}

export class CreateDeviceRequestDTO {
  device: CreateDeviceDTO;
}

export class AWSIntegrationDTO {
  accessKeyID: string;
  secretAccessKey: string;
  marshaler: string;
  region: string;
  topicARN: string;
  applicationID: string;
}

export class AWSIntegrationRequestDTO {
  integration: AWSIntegrationDTO;
}

export class OrganizationDTO {
  id: string;
  name: string;
  displayName: string;
  canHaveGateways: boolean;
  maxGatewayCount: number;
  maxDeviceCount: number;
}

export class OrganizationResponseDTO {
  organization: OrganizationDTO;
  createdAt: string;
  updatedAt: string;
}

export class OrganizationsResponseDTO {
  totalCount: string;
  result: OrganizationDTO[];
}
export class ApplicationDTO {
  id: string;
  name: string;
  description: string;
  organizationID: string;
  serviceProfileID: string;
  payloadCodec: string;
  payloadEncoderScript: string;
  payloadDecoderScript: string;
}

export class ApplicationResponseDTO {
  application: ApplicationDTO;
}

export class ApplicationsResponseDTO {
  totalCount: string;
  result: ApplicationDTO[];
}

export class DeviceProfileDTO {
  id: string;
  name: string;
  networkServerID: string;
  macVersion: string;
  regParamsRevision: string;
  adrAlgorithmID: string;
  maxEIRP: number;
  uplinkInterval: string;
  organizationID: string;
}

export class DeviceProfileResponseDTO {
  deviceProfile: DeviceProfileDTO;
}

export class DeviceProfilesResponseDTO {
  totalCount: string;
  result: DeviceProfileDTO[];
}

export interface GatewayDTO {
  location?: object;
  name: string;
  description: string;
  id: string;
  gatewayProfileID: string;
  serviceProfileID: string;
  networkServerID: string;
  discoveryEnabled: boolean;
  organizationID: string;
}

export class CreateGatewayRequestDTO {
  gateway: GatewayDTO;
}
