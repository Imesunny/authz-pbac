import { OrganisationEntity } from '@organisation/entity/organisation.entity';
import {
  AWSIntegrationRequestDTO,
  CreateApplicationRequestDTO,
  CreateChirpStackOrgDTO,
  CreateDeviceProfileRequestDTO,
  CreateDeviceRequestDTO,
  CreateGatewayRequestDTO,
  CreateServiceProfileRequestDTO,
  DeviceQueuePayload,
} from './chirp.stack.dto';
import {
  MarshalerType,
  defaultApplication,
  defaultDosingDevProfile,
  defaultGateway,
  defaultServiceProfile,
  defaultStandAloneDevProfile,
} from './const';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { DeviceV2Entity } from '@farm/entity/device.v2.entity';

export class ChirpStackMapper {
  static orgEntityToCreateChirpStackOrgDTO(
    org: OrganisationEntity,
  ): CreateChirpStackOrgDTO {
    return {
      organization: {
        name: org.organisationId,
        displayName: org.organisationName,
        canHaveGateways: true,
      },
    };
  }

  static toDefaultCreateServiceProfileDTO(
    orgId: string,
  ): CreateServiceProfileRequestDTO {
    return {
      serviceProfile: {
        organizationID: orgId,
        name: defaultServiceProfile.NAME,
        networkServerID: defaultServiceProfile.NETWORK_SERVER_ID,
        addGWMetaData: defaultServiceProfile.ADD_GATEWAY_METADATA,
        nwkGeoLoc: defaultServiceProfile.NW_GEO_LOCATE,
      },
    };
  }

  static toDefaultDosingCreateDeviceProfileDTO(
    orgID: string,
  ): CreateDeviceProfileRequestDTO {
    return {
      deviceProfile: {
        name: defaultDosingDevProfile.NAME,
        networkServerID: defaultDosingDevProfile.NETWORK_SERVER_ID,
        macVersion: defaultDosingDevProfile.MAC_VERSION,
        regParamsRevision: defaultDosingDevProfile.REG_PARAMS_REVISION,
        adrAlgorithmID: defaultDosingDevProfile.ADDR_ALGORITHM_ID,
        maxEIRP: defaultDosingDevProfile.MAX_EIRP,
        uplinkInterval: defaultDosingDevProfile.UPLINK_INTERVAL,
        organizationID: orgID,
        supportsJoin: true,
      },
    };
  }

  static toDefaultStandAloneCreateDeviceProfileDTO(
    orgID: string,
  ): CreateDeviceProfileRequestDTO {
    return {
      deviceProfile: {
        name: defaultStandAloneDevProfile.NAME,
        networkServerID: defaultStandAloneDevProfile.NETWORK_SERVER_ID,
        macVersion: defaultStandAloneDevProfile.MAC_VERSION,
        regParamsRevision: defaultStandAloneDevProfile.REG_PARAMS_REVISION,
        adrAlgorithmID: defaultStandAloneDevProfile.ADDR_ALGORITHM_ID,
        maxEIRP: defaultStandAloneDevProfile.MAX_EIRP,
        uplinkInterval: defaultStandAloneDevProfile.UPLINK_INTERVAL,
        organizationID: orgID,
        supportsJoin: true,
      },
    };
  }

  static toDefaultApplicationCreateDTO(
    orgID: string,
    serviceProfile: string,
  ): CreateApplicationRequestDTO {
    return {
      application: {
        name: defaultApplication.NAME,
        description: defaultApplication.DESCRIPTION,
        organizationID: orgID,
        serviceProfileID: serviceProfile,
      },
    };
  }

  static toCreateGatewayDTO(
    gatewayId: string,
    serviceProfileId: string,
    organisationId: string,
  ): CreateGatewayRequestDTO {
    return {
      gateway: {
        gatewayProfileID: defaultGateway.GATEWAY_PROFILE_ID,
        id: gatewayId,
        name: defaultGateway.NAME,
        description: defaultGateway.DESCRIPTION,
        serviceProfileID: serviceProfileId,
        networkServerID: defaultGateway.NETWORK_SERVER_ID,
        organizationID: organisationId,
        discoveryEnabled: true,
        location: {
          location: {
            latitude: 21.23639,
            longitude: 72.87592,
            altitude: 76,
            source: 'UNKNOWN',
            accuracy: 0,
          },
        },
      },
    };
  }

  static toSNSIntegrationDTO(
    applicationID: string,
    configService: ConfigurationService,
  ): AWSIntegrationRequestDTO {
    return {
      integration: {
        accessKeyID: configService.aws().accessKeyID,
        secretAccessKey: configService.aws().secretAccessKey,
        marshaler: MarshalerType.JSON,
        region: configService.aws().region,
        topicARN: configService.sns().topic,
        applicationID,
      },
    };
  }

  static toCreateDeviceDTO(
    applicationId: string,
    deviceProfileId: string,
    skipFCntCheck: boolean,
    device: DeviceV2Entity,
  ): CreateDeviceRequestDTO {
    return {
      device: {
        applicationID: applicationId,
        devEUI: device.networkDevice.devEUI as string,
        deviceProfileID: deviceProfileId,
        name: device.deviceName,
        description: device.description,
        skipFCntCheck,
      },
    };
  }

  static toDeviceQueueItemDTO(
    data: string,
    devEUI: string,
  ): DeviceQueuePayload {
    return {
      devEUI: devEUI,
      confirmed: true,
      data: data,
      fPort: 2,
    };
  }
}
