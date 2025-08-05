import { Injectable } from '@nestjs/common';
import * as AWS from 'aws-sdk';
import { ConfigurationService } from '@configuration/configuration.service';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class SnsService {
  private readonly logger = new LoggerService(SnsService.name);
  private readonly sns: AWS.SNS;

  constructor(private readonly configService: ConfigurationService) {
    this.sns = new AWS.SNS({
      region: this.configService.sns().region,
      accessKeyId: this.configService.aws().accessKeyID,
      secretAccessKey: this.configService.aws().secretAccessKey,
    });
  }

  async sendSMS(phoneNumber: string, message: string): Promise<void> {
    const params = {
      Message: message,
      PhoneNumber: phoneNumber,
    };

    try {
      await this.sns.publish(params).promise();
      this.logger.Log('SMS sent successfully');
    } catch (error) {
      this.logger.Error('Error sending SMS:', error);
      throw error;
    }
  }
}
