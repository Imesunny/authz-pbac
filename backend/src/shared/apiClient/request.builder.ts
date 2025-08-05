import { APIMethod } from '@shared/apiClient/const';

export class RequestBuilder<T> {
  private method: APIMethod;
  private url: string;
  private data?: any;
  private headers: Record<string, string> = {};
  private params: Record<string, string> = {};

  constructor(method: APIMethod, url: string) {
    this.method = method;
    this.url = url;
  }

  setData(data: T): RequestBuilder<T> {
    this.data = data;
    return this;
  }

  setHeader(key: string, value: string): RequestBuilder<T> {
    this.headers[key] = value;
    return this;
  }

  setQueryParam(key: string, value: string): RequestBuilder<T> {
    this.params[key] = value;
    return this;
  }

  setQueryParams(params: Record<string, string>): RequestBuilder<T> {
    this.params = { ...this.params, ...params };
    return this;
  }

  build(): {
    method: string;
    url: string;
    data?: T;
    headers: Record<string, string>;
    params: Record<string, string>;
  } {
    return {
      method: this.method,
      url: this.url,
      data: this.data,
      headers: this.headers,
      params: this.params,
    };
  }
}
