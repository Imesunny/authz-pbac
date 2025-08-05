import { Injectable } from '@nestjs/common';
import { ApiClient } from '@shared/apiClient/api.client';
import { APIMethod } from '@shared/apiClient/const';
import { RequestBuilder } from '@shared/apiClient/request.builder';
import { PolygonResponseDto } from './agro-monitoring.dto';
import { ConfigurationService } from '@shared/configuration/configuration.service';

@Injectable()
export class AgroMonitoringClient {
  private readonly apiClient: ApiClient;
  private readonly appId: string;

  constructor(private readonly configService: ConfigurationService) {
    this.appId = this.configService.agro().apiKey;
    this.apiClient = new ApiClient(
      `${this.configService.agro().baseURL}/${
        this.configService.agro().version
      }`,
      {
        'Content-Type': 'application/json',
      },
    );
  }

  async getPolygon(polygonId: string): Promise<PolygonResponseDto> {
    const requestBuilder = new RequestBuilder(
      APIMethod.GET,
      `/polygons/${polygonId}`,
    ).setQueryParam('appid', this.appId);

    const response = await this.apiClient.request<PolygonResponseDto>(
      requestBuilder,
    );

    return response.data;
  }

  async getNVDIHistory(
    polygonId: string,
    startDate: number,
    endDate: number,
  ): Promise<PolygonResponseDto> {
    const requestBuilder = new RequestBuilder(APIMethod.GET, `/ndvi/history`)
      .setQueryParam('appid', this.appId)
      .setQueryParam('start', startDate.toString())
      .setQueryParam('end', endDate.toString())
      .setQueryParam('polyid', polygonId);
    const response = await this.apiClient.request<PolygonResponseDto>(
      requestBuilder,
    );
    return response.data;
  }

  async getImageHistory(
    polygonId: string,
    startDate: number,
    endDate: number,
  ): Promise<PolygonResponseDto> {
    const requestBuilder = new RequestBuilder(APIMethod.GET, `/image/search`)
      .setQueryParam('appid', this.appId)
      .setQueryParam('start', startDate.toString())
      .setQueryParam('end', endDate.toString())
      .setQueryParam('polyid', polygonId);
    const response = await this.apiClient.request<PolygonResponseDto>(
      requestBuilder,
    );
    return response.data;
  }
}
