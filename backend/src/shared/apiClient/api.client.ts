import axios, { AxiosInstance, AxiosResponse, ResponseType } from 'axios';
import { Injectable } from '@nestjs/common';
import { RequestBuilder } from '@shared/apiClient/request.builder';

@Injectable()
export class ApiClient {
  private client: AxiosInstance;

  constructor(
    baseURL: string,
    headers?: Record<string, string>,
    responseType: ResponseType = 'json',
  ) {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      responseType: responseType,
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
    });
  }
  setRespnseType(responseType: ResponseType): void {
    this.client.defaults.responseType = responseType;
  }

  setBaseURL(baseURL: string): void {
    this.client.defaults.baseURL = baseURL;
  }

  setHeader(key: string, value: string): void {
    this.client.defaults.headers[key] = value;
  }
  async request<T, K = any>(
    builder: RequestBuilder<K>,
  ): Promise<AxiosResponse<T>> {
    const { method, url, data, headers, params } = builder.build();

    try {
      return await this.client.request({
        method,
        url,
        data,
        headers,
        params,
      });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): Error {
    throw new Error(
      error.response ? error.response.data.message : 'API request failed',
    );
  }
}
