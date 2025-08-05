// aws-ses.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { LoggerService } from '@shared/logger/logger';
import * as AWS from 'aws-sdk';

@Injectable()
export class SesClient {
  private readonly ses: AWS.SES;
  private readonly logger = new LoggerService(SesClient.name);

  constructor() {
    this.ses = new AWS.SES({ apiVersion: '2010-12-01', region: 'ap-south-1' });
  }

  async sendEmail(to: string, subject: string, message: string): Promise<void> {
    const params = {
      Destination: {
        ToAddresses: [to],
      },
      Message: {
        Body: {
          Text: { Data: message },
        },
        Subject: { Data: subject },
      },
      Source: 'kamal_kishore@avocadolabs.in',
    };

    try {
      await this.ses.sendEmail(params).promise();
    } catch (error) {
      this.logger.Error(`Error sending email: ${error.message}`);
    }
  }

  async sendEmailWithHtmlBody(to: string, subject: string, body: string) {
    const params = {
      Destination: {
        ToAddresses: [to],
      },
      Message: {
        Body: {
          Html: {
            Charset: 'UTF-8',
            Data: body,
          },
        },
        Subject: {
          Charset: 'UTF-8',
          Data: subject,
        },
      },
      Source: 'kamal_kishore@avocadolabs.in',
    };

    return this.ses.sendEmail(params).promise();
  }

  async sendTemplateEmail(
    email: string,
    templateName: string,
    templateData: any,
  ) {
    const params: AWS.SES.SendTemplatedEmailRequest = {
      Destination: {
        ToAddresses: [email],
      },
      Template: templateName,
      TemplateData: JSON.stringify(templateData),
      Source: 'noreply@growloc.farm',
    };

    try {
      const result = await this.ses.sendTemplatedEmail(params).promise();
      this.logger.Log('Email sent:', result);
    } catch (error) {
      this.logger.Error('Error sending email:', error);
    }
  }
}
