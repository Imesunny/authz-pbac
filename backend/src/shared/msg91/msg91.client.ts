import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { LoggerService } from '@shared/logger/logger';
import { AxiosResponse } from 'axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class Msg91Client {
  private readonly apiKey: string;
  private readonly URL: string;
  private readonly logger = new LoggerService(Msg91Client.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly config: ConfigurationService,
  ) {
    this.apiKey = this.config.msg91().apiKey;
    this.URL = `${this.config.msg91().url}`;
  }

  async sendSMS(params: Record<string, any>): Promise<any> {
    try {
      const url = `${this.URL}`;
      const response: AxiosResponse = await firstValueFrom(
        this.httpService.post(url, params, {
          headers: {
            authkey: this.apiKey,
          },
        }),
      );
      if (response.data.type === 'error') {
        throw new Error(response.data.message);
      }
    } catch (e) {
      this.logger.Error('failed to send the SMS', e);
    }
  }
}
