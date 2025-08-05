import { WebClient } from '@slack/web-api';
import { Injectable, Logger } from '@nestjs/common';

import { ConfigurationService } from '@shared/configuration/configuration.service';

@Injectable()
export class SlackClient {
  private readonly slackClient: WebClient;
  private readonly logger = new Logger(SlackClient.name);

  constructor(private readonly configService: ConfigurationService) {
    this.slackClient = new WebClient(this.configService.slack().accessToken);
  }

  public async sendMessage(message: string): Promise<void> {
    try {
      this.slackClient.chat.postMessage({
        channel: this.configService.slack().channel,
        text: message,
      });
    } catch (error) {
      this.logger.error(`slack notification err ${error}`);
    }
  }
}
