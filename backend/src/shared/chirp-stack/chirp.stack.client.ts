import { Injectable, Logger } from '@nestjs/common';
import { ApiClient } from '@shared/apiClient/api.client';
import { RequestBuilder } from '@shared/apiClient/request.builder';
import { APIMethod } from '@shared/apiClient/const';
import {
  CreateChirpStackOrgDTO,
  CreateServiceProfileRequestDTO,
  CreateDeviceProfileRequestDTO,
  CreateEntityResponseDTO,
  CreateApplicationRequestDTO,
  CreateDeviceRequestDTO,
  LoraWanNetworkDevice,
  OrganizationResponseDTO,
  ApplicationsResponseDTO,
  ApplicationDTO,
  OrganizationsResponseDTO,
  OrganizationDTO,
  DeviceProfileDTO,
  DeviceProfilesResponseDTO,
  CreateGatewayRequestDTO,
  DeviceQueuePayload,
} from './chirp.stack.dto';
import { BadRequestHTTPException } from '@error/error';
import { ConfigurationService } from '@configuration/configuration.service';
import { chirpStackAPI } from './const';
import { OrganisationEntity } from '@organisation/entity/organisation.entity';
import { ChirpStackMapper } from './chirp.stack.mapper';
import { DeviceV2Entity } from '@farm/entity/device.v2.entity';
import { DownlinkCommandsDTO } from '@farm/dto/device.config.dto.v2';
import { DownlinkContext } from '@farm/device/strategies/dowlink.context';
import { ChirpStackQueueResolverService } from './chirp-stack-queue/chirp.stack.queue.resolver';
import { DownlinkCommandQueueItem } from './chirp-stack-queue/entity/command.queueItem.entity';

@Injectable()
export class ChirpStackService {
  private chirpStackApi: ApiClient;
  constructor(
    private configService: ConfigurationService,
    private readonly queueResolver: ChirpStackQueueResolverService,
  ) {
    this.chirpStackApi = new ApiClient(
      this.configService.chirpStack().api.baseURL,
      {
        Authorization: `Bearer ${this.configService.chirpStack().api.token}`,
      },
    );
  }

  async createOrganization(
    dto: CreateChirpStackOrgDTO,
  ): Promise<CreateEntityResponseDTO> {
    try {
      const request = new RequestBuilder<CreateChirpStackOrgDTO>(
        APIMethod.POST,
        chirpStackAPI.ORGANIZATION,
      ).setData(dto);
      const result = await this.chirpStackApi.request<
        CreateEntityResponseDTO,
        CreateChirpStackOrgDTO
      >(request);
      return result?.data;
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async getOrganizations(): Promise<OrganizationDTO[]> {
    try {
      const request = new RequestBuilder(
        APIMethod.GET,
        chirpStackAPI.ORGANIZATION,
      ).setQueryParams({
        limit: '9999',
      });
      const result = await this.chirpStackApi.request<OrganizationsResponseDTO>(
        request,
      );
      return result.data.result;
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async getOrganizationById(orgId: string): Promise<OrganizationDTO> {
    try {
      const request = new RequestBuilder(
        APIMethod.GET,
        `${chirpStackAPI.ORGANIZATION}/${orgId}`,
      );
      const result = await this.chirpStackApi.request<OrganizationResponseDTO>(
        request,
      );
      return result.data.organization;
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async createServiceProfile(
    dto: CreateServiceProfileRequestDTO,
  ): Promise<CreateEntityResponseDTO> {
    try {
      const request = new RequestBuilder<CreateServiceProfileRequestDTO>(
        APIMethod.POST,
        chirpStackAPI.SERVICE_PROFILE,
      ).setData(dto);
      const result = await this.chirpStackApi.request<
        CreateEntityResponseDTO,
        CreateServiceProfileRequestDTO
      >(request);
      return result?.data;
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async createDeviceProfile(
    dto: CreateDeviceProfileRequestDTO,
  ): Promise<CreateEntityResponseDTO> {
    try {
      const request = new RequestBuilder<CreateDeviceProfileRequestDTO>(
        APIMethod.POST,
        chirpStackAPI.DEVICE_PROFILE,
      ).setData(dto);
      const result = await this.chirpStackApi.request<
        CreateEntityResponseDTO,
        CreateDeviceProfileRequestDTO
      >(request);
      return result?.data;
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async createApplication(
    dto: CreateApplicationRequestDTO,
  ): Promise<CreateEntityResponseDTO> {
    try {
      const request = new RequestBuilder<CreateApplicationRequestDTO>(
        APIMethod.POST,
        chirpStackAPI.APPLICATION,
      ).setData(dto);
      const result = await this.chirpStackApi.request<
        CreateEntityResponseDTO,
        CreateApplicationRequestDTO
      >(request);
      return result?.data;
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async createGateway(dto: CreateGatewayRequestDTO) {
    try {
      const request = new RequestBuilder<CreateGatewayRequestDTO>(
        APIMethod.POST,
        chirpStackAPI.GATEWAY,
      ).setData(dto);
      await this.chirpStackApi.request(request);
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async getFirstApplicationByOrgId(orgId: string): Promise<ApplicationDTO> {
    try {
      const request = new RequestBuilder(
        APIMethod.GET,
        chirpStackAPI.APPLICATION,
      ).setQueryParams({
        limit: '1',
        organizationID: orgId,
      });
      const result = await this.chirpStackApi.request<ApplicationsResponseDTO>(
        request,
      );
      const apps = result?.data;
      if (apps.totalCount === '0') {
        throw BadRequestHTTPException(
          'no application not found with orgId: ' + orgId,
        );
      }
      return apps.result[0];
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async getDeviceProfilesByOrgId(orgId: string): Promise<DeviceProfileDTO[]> {
    try {
      const request = new RequestBuilder(
        APIMethod.GET,
        chirpStackAPI.DEVICE_PROFILE,
      ).setQueryParams({
        limit: '2',
        organizationID: orgId,
      });
      const result =
        await this.chirpStackApi.request<DeviceProfilesResponseDTO>(request);
      const apps = result?.data;
      if (apps.totalCount === '0') {
        throw BadRequestHTTPException(
          'no device profiles not found with orgId: ' + orgId,
        );
      }
      return apps.result;
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }
  async integrateSNSToApplication(applicationID: string) {
    try {
      const request = new RequestBuilder(
        APIMethod.POST,
        `${chirpStackAPI.APPLICATION}/${applicationID}/integrations/aws-sns`,
      ).setData(
        ChirpStackMapper.toSNSIntegrationDTO(applicationID, this.configService),
      );
      await this.chirpStackApi.request(request);
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async createDevice(
    dto: CreateDeviceRequestDTO,
  ): Promise<CreateEntityResponseDTO> {
    try {
      const request = new RequestBuilder<CreateDeviceRequestDTO>(
        APIMethod.POST,
        chirpStackAPI.DEVICE,
      ).setData(dto);
      const result = await this.chirpStackApi.request<
        CreateEntityResponseDTO,
        CreateDeviceRequestDTO
      >(request);
      return result?.data;
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }
  async getDevice(devEUI: string): Promise<LoraWanNetworkDevice> {
    try {
      const buildRequest = new RequestBuilder(
        APIMethod.GET,
        `${chirpStackAPI.DEVICE}/${devEUI}`,
      );

      const resp = await this.chirpStackApi.request<LoraWanNetworkDevice>(
        buildRequest,
      );

      return resp?.data;
    } catch (error) {
      throw BadRequestHTTPException(error.message);
    }
  }

  async activateDevice(devEUI: string, activationKey: string) {
    try {
      const buildRequest = new RequestBuilder(
        APIMethod.POST,
        `${chirpStackAPI.DEVICE}/${devEUI}/keys`,
      ).setData({
        deviceKeys: {
          nwkKey: activationKey,
          devEUI: devEUI,
        },
      });

      await this.chirpStackApi.request(buildRequest);
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async createDeviceInOrganization(
    device: DeviceV2Entity,
    orgId: string,
    activationKey: string,
  ) {
    try {
      const app = await this.getFirstApplicationByOrgId(orgId);
      const deviceProfiles = await this.getDeviceProfilesByOrgId(orgId);
      const deviceProfile = deviceProfiles.find(
        (dp) => dp.name === device.type,
      );
      if (!deviceProfile) {
        throw BadRequestHTTPException(
          'no device profile found with name: ' + device.type,
        );
      }
      await this.createDevice(
        ChirpStackMapper.toCreateDeviceDTO(
          app.id,
          deviceProfile.id,
          true,
          device,
        ),
      );

      await this.activateDevice(
        device.networkDevice.devEUI as string,
        activationKey,
      );
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async createOrgWithProfiles(
    org: OrganisationEntity,
    gatewayId: string,
  ): Promise<string> {
    try {
      const orgResult = await this.createOrganization(
        ChirpStackMapper.orgEntityToCreateChirpStackOrgDTO(org),
      );
      const serviceProfileResult = await this.createServiceProfile(
        ChirpStackMapper.toDefaultCreateServiceProfileDTO(orgResult.id),
      );

      await this.createDeviceProfile(
        ChirpStackMapper.toDefaultDosingCreateDeviceProfileDTO(orgResult.id),
      );

      await this.createDeviceProfile(
        ChirpStackMapper.toDefaultStandAloneCreateDeviceProfileDTO(
          orgResult.id,
        ),
      );
      const app = await this.createApplication(
        ChirpStackMapper.toDefaultApplicationCreateDTO(
          orgResult.id,
          serviceProfileResult.id,
        ),
      );
      await this.integrateSNSToApplication(app.id);
      await this.createGateway(
        ChirpStackMapper.toCreateGatewayDTO(
          gatewayId,
          serviceProfileResult.id,
          orgResult.id,
        ),
      );
      return orgResult.id;
    } catch (error) {
      throw BadRequestHTTPException(error);
    }
  }

  async enqueueDownlink(devEUI: string, payload: DeviceQueuePayload) {
    try {
      const buildRequest = new RequestBuilder(
        APIMethod.POST,
        `${chirpStackAPI.DEVICE}/${devEUI}/queue`,
      ).setData({
        queueItem: payload,
      });

      const res = await this.chirpStackApi.request<{ id: string }>(
        buildRequest,
      );

      return res?.data?.id;
    } catch (error) {
      Logger.error('enqueueDownlink error: ', error);
      throw error;
    }
  }

  async enqueueDownlinks(
    devEUI: string,
    payloads: DownlinkCommandsDTO,
  ): Promise<{
    queueItems: DownlinkCommandQueueItem[];
    errors: Error[];
  }> {
    const context = new DownlinkContext(devEUI);
    const downlinks = context?.encode(payloads);
    const queueItems: DownlinkCommandQueueItem[] = [];
    const errors: Error[] = [];
    try {
      for (const downlink of downlinks) {
        const item = await this.queueResolver.processDownlink(downlink);
        queueItems.push(item);
      }
    } catch (error) {
      Logger.error('enqueueDownlink error: ', error);
      errors.push(error);
    }

    return { queueItems, errors };
  }
  /* async isDeviceOn(devEUI: string): Promise<boolean> {
    const result = await this.getDevice(devEUI);

    if (!result) {
      throw BadRequestHTTPException('device not found with EUI: ' + devEUI);
    }

    return result.deviceStatusBattery <= 100;
  }
  async isRouterConnected(devEUI: string): Promise<boolean> {
    Logger.log('devEUI: ', devEUI);
    return true;
  }

  async getDevice(devEUI: string): Promise<LoraWanNetworkDev> {
    const buildRequest = new RequestBuilder(
      APIMethod.GET,
      `devices/${devEUI}`,
    ).setHeader('Authorization', this.configService.chirpStack().api.token);

    const resp = await this.chirpStackApi.request<any>(buildRequest);

    return resp.data;
  }

  async OperateRelay(devEUI: string, operateRelay: DosingOperateRelay) {
    const buildRequest = new RequestBuilder(
      APIMethod.POST,
      `devices/${devEUI}/queue`,
    )
      .setData(
        this.getDownLinkPayload(devEUI, {
          devEui: '0102030405060708',
          confirmed: true,
          fPort: 2,
          object: operateRelay,
        }),
      )
      .setHeader('Authorization', this.configService.chirpStack().api.token);

    await this.chirpStackApi.request<any>(buildRequest);
  }
  async NodeRTCTime(devEUI: string, nodeRTCTime: NodeRTCTime) {
    const buildRequest = new RequestBuilder(
      APIMethod.POST,
      `devices/${devEUI}/queue`,
    )
      .setData(
        this.getDownLinkPayload(devEUI, {
          devEui: devEUI,
          confirmed: true,
          fPort: 2,
          object: nodeRTCTime,
        }),
      )
      .setHeader('Authorization', this.configService.chirpStack().api.token);

    await this.chirpStackApi.request<any>(buildRequest);
  }
  async NodeUplinkIntervalTime(
    devEUI: string,
    nodeUplinkIntervalTime: NodeUplinkIntervalTime,
  ) {
    const buildRequest = new RequestBuilder(
      APIMethod.POST,
      `devices/${devEUI}/queue`,
    )
      .setData(
        this.getDownLinkPayload(devEUI, {
          devEui: devEUI,
          confirmed: true,
          fPort: 2,
          object: nodeUplinkIntervalTime,
        }),
      )
      .setHeader('Authorization', this.configService.chirpStack().api.token);

    const resp = await this.chirpStackApi.request<any>(buildRequest);

    console.log({ resp, data: resp.data });
  }
  async DoseECSetting(devEUI: string, doseECSetting: DoseECSetting) {
    const buildRequest = new RequestBuilder(
      APIMethod.POST,
      `devices/${devEUI}/queue`,
    )
      .setData(
        this.getDownLinkPayload(devEUI, {
          devEui: devEUI,
          confirmed: true,
          fPort: 2,
          object: doseECSetting,
        }),
      )
      .setHeader('Authorization', this.configService.chirpStack().api.token);

    await this.chirpStackApi.request<any>(buildRequest);
  }
  async DosePHSetting(devEUI: string, dosePHSetting: DosePHSetting) {
    const buildRequest = new RequestBuilder(
      APIMethod.POST,
      `devices/${devEUI}/queue`,
    )
      .setData(
        this.getDownLinkPayload(devEUI, {
          devEui: devEUI,
          confirmed: true,
          fPort: 2,
          object: dosePHSetting,
        }),
      )
      .setHeader('Authorization', this.configService.chirpStack().api.token);

    const resp = await this.chirpStackApi.request<any>(buildRequest);

    console.log({ resp, data: resp.data });
  }
  async DoseECAndPHSetting(
    devEUI: string,
    doseECAndPHSetting: DoseECAndPHSetting,
  ) {
    const buildRequest = new RequestBuilder(
      APIMethod.POST,
      `devices/${devEUI}/queue`,
    )
      .setData(
        this.getDownLinkPayload(devEUI, {
          devEui: devEUI,
          confirmed: true,
          fPort: 2,
          object: doseECAndPHSetting,
        }),
      )
      .setHeader('Authorization', this.configService.chirpStack().api.token);

    await this.chirpStackApi.request<any>(buildRequest);
  }
  async DoseAlarmSetting(devEUI: string, doseAlarmSetting: DoseAlarmSetting) {
    const buildRequest = new RequestBuilder(
      APIMethod.POST,
      `devices/${devEUI}/queue`,
    )
      .setData(
        this.getDownLinkPayload(devEUI, {
          devEui: devEUI,
          confirmed: true,
          fPort: 2,
          object: doseAlarmSetting,
        }),
      )
      .setHeader('Authorization', this.configService.chirpStack().api.token);

    return await this.chirpStackApi.request<any>(buildRequest);
  }
  async DoseRTCTime(devEUI: string, doseRTCTime: DoseRTCTime) {
    const buildRequest = new RequestBuilder(
      APIMethod.POST,
      `devices/${devEUI}/queue`,
    )
      .setData(
        this.getDownLinkPayload(devEUI, {
          devEui: devEUI,
          confirmed: true,
          fPort: 2,
          object: doseRTCTime,
        }),
      )
      .setHeader('Authorization', this.configService.chirpStack().api.token);

    return await this.chirpStackApi.request<any>(buildRequest);
  }
  async DoseIntervalTime(devEUI: string, doseIntervalTime: DoseIntervalTime) {
    const buildRequest = new RequestBuilder(
      APIMethod.POST,
      `devices/${devEUI}/queue`,
    )
      .setData(
        this.getDownLinkPayload(devEUI, {
          devEui: devEUI,
          confirmed: true,
          fPort: 2,
          object: doseIntervalTime,
        }),
      )
      .setHeader('Authorization', this.configService.chirpStack().api.token);

    return await this.chirpStackApi.request<any>(buildRequest);
  }

  getDownLinkPayload(devEUI: string, jsonPayload: any): any {
    return {
      deviceQueueItem: {
        jsonObject: JSON.stringify(instanceToPlain(jsonPayload)),
        fPort: 2,
        confirmed: true,
        devEUI: devEUI,
      },
    };
  } */
}
