import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { ConfigurationService } from '@shared/configuration/configuration.service';

export class UserSignupData {
  name: string;
  phone: string;
  password: string;
  url: string;
}

export class TaskNotificationData {
  name: string;
  phone: string;
  taskName: string;
  category: string;
  description: string;
}

export class WhatsAppClientMapper {
  static toTemplateMessage(recipient: string, msg: string) {
    return JSON.stringify({
      messaging_product: 'whatsapp',
      to: recipient,
      type: 'template',
      template: {
        name: 'growloc_alert',
        language: {
          code: 'en_US',
        },
        components: [
          {
            type: 'body',
            parameters: [
              {
                type: 'text',
                text: msg,
              },
            ],
          },
        ],
      },
    });
  }

  static toUsersignupTemplate(data: UserSignupData) {
    return JSON.stringify({
      messaging_product: 'whatsapp',
      to: data.phone,
      type: 'template',
      template: {
        name: 'user_signup_alert',
        language: {
          code: 'en_US',
        },
        components: [
          {
            type: 'body',
            parameters: [
              {
                type: 'text',
                text: data.name,
              },
              {
                type: 'text',
                text: data.phone,
              },
              {
                type: 'text',
                text: data.password,
              },
              {
                type: 'text',
                text: data.url,
              },
            ],
          },
        ],
      },
    });
  }

  static toTaskNotificationTemplate(data: TaskNotificationData) {
    return JSON.stringify({
      messaging_product: 'whatsapp',
      to: data.phone,
      type: 'template',
      template: {
        name: 'task_notification',
        language: {
          code: 'en_US',
        },
        components: [
          {
            type: 'body',
            parameters: [
              {
                type: 'text',
                text: data.name,
              },
              {
                type: 'text',
                text: data.taskName,
              },
              {
                type: 'text',
                text: data.category,
              },
              {
                type: 'text',
                text: data.description,
              },
            ],
          },
        ],
      },
    });
  }
}

@Injectable()
export class WhatsAppClient {
  private readonly logger = new Logger(WhatsAppClient.name);

  constructor(private readonly configService: ConfigurationService) {}

  async callSendMessageApi(data: any): Promise<void> {
    const url = `https://graph.facebook.com/${
      this.configService.whatsApp().version
    }/${this.configService.whatsApp().phoneNumberId}/messages`;

    const config = {
      method: 'post',
      url,
      headers: {
        Authorization: `Bearer ${this.configService.whatsApp().accessToken}`,
        'Content-Type': 'application/json',
      },
      data: data,
    };
    return axios(config);
  }

  async sendNotification(recipient: string, msg: string): Promise<void> {
    const templateMsg = WhatsAppClientMapper.toTemplateMessage(recipient, msg);

    this.callSendMessageApi(templateMsg)
      .then(() => {
        this.logger.log(`whatsApp notification send success`);
      })
      .catch((err) => {
        this.logger.log(`whatsApp notification send failed ${err}`);
      });
  }

  async sendUserSignupMsg(data: UserSignupData): Promise<void> {
    const templateMsg = WhatsAppClientMapper.toUsersignupTemplate(data);

    this.callSendMessageApi(templateMsg)
      .then(() => {
        this.logger.log(`whatsApp notification send success`);
      })
      .catch((err) => {
        this.logger.log(`whatsApp notification send failed ${err}`);
      });
  }

  async sendTaskNotification(data: TaskNotificationData): Promise<void> {
    const templateMsg = WhatsAppClientMapper.toTaskNotificationTemplate(data);

    this.callSendMessageApi(templateMsg)
      .then(() => {
        this.logger.log(`whatsApp notification send success`);
      })
      .catch((err) => {
        this.logger.log(`whatsApp notification send failed ${err}`);
      });
  }
}
