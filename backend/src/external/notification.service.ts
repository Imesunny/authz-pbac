import { Injectable, Logger } from '@nestjs/common';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { WhatsAppClient } from '@external/whats-app/whats.app.client';
import { SnsService } from '@shared/aws/sns.service';
import { SesClient } from '@external/ses/ses.client';
import { SlackClient } from '@external/slack/slack.client';
import { UserService } from '@user/user.service';
import { FarmService } from '@farm/farm.service';
import { UserResponseDto } from '@user/dto/create.user.dto';
import { NotificationMapper } from '@external/mapper/notification.mapper';
import { ChannelService } from 'rule/channel/channel.service';
import { WhatsAppService } from '@channel/whatsapp/whats-app.service';
import { AlertVariableDTO } from 'rule/dto/alert.dto';
import { getAlertMessage } from 'rule/utils';
import { AlertConfigService } from 'rule/alert-config.service';

@Injectable()
export class NotificationService {
  constructor(
    private readonly configService: ConfigurationService,
    private readonly whatsAppClient: WhatsAppClient,
    private readonly snsService: SnsService,
    private readonly farmService: FarmService,
    private readonly userService: UserService,
    private readonly sesClient: SesClient,
    private readonly slackClient: SlackClient,
    private readonly alsertService: AlertConfigService,
    private readonly channelService: ChannelService,
    private readonly whatsAppService: WhatsAppService,
  ) {}

  slackToken = this.configService.slack().accessToken;
  channelName = this.configService.slack().channel;

  // @OnEvent(JSON_RULE_EVENT)
  // async handleNotification(event: NotificationEvemtDto): Promise<void> {
  //   this.alsertService.UpdateAlertRule(event.alertRule.ruleId, {
  //     lastNotificationSent: new Date(),
  //   });
  //   const users: UserResponseDto[] = [];
  //   event.alertRule.subscribers.map(async (sub) => {
  //     const user = await this.userService.getUser(
  //       sub,
  //       event.alertRule.organisationId as string,
  //     );
  //     users.push(user);
  //   });

  //   const farm = await this.farmService.getFarm(event.alertRule.farmId);
  //   const org = await this.userService.getOrganisation(
  //     event.alertRule.organisationId,
  //   );

  //   const msg = NotificationMapper.toNotificationMsg(farm, org, event);
  //   this.alsertService.addNotificationLogs(
  //     AlertRuleMapper.toCreateNotificationLogs(
  //       event.alertRule,
  //       msg,
  //       event.facts,
  //     ),
  //   );

  //   this.handleSlackNotification(msg);
  //   event.alertRule.channels.map(async (channelId:any) => {
  //     const channel = await this.channelService.getChannel(channelId);
  //     switch (channel.channelType) {
  //       // case NotificationChannel.SLACK:
  //       //   this.handleSlackNotification(msg);
  //       //   break;
  //       case NotificationChannel.WHATSAPP:
  //         this.handleWhatsAppNotification(users, msg);
  //         break;
  //       case NotificationChannel.SMS:
  //         this.handleSnsNotification(users, msg);
  //         break;
  //       case NotificationChannel.EMAIL:
  //         this.handleEmailNotification(users, msg);
  //         break;
  //       default:
  //         break;
  //     }
  //   });
  // }

  async handleSlackNotification(msg: string): Promise<void> {
    this.slackClient.sendMessage(msg);
  }

  async handleSnsNotification(
    users: UserResponseDto[],
    params: AlertVariableDTO,
  ): Promise<void> {
    users.map((usr) => {
      if (usr.phone) {
        this.snsService.sendSMS(
          usr.phone,
          getAlertMessage(usr.firstName, params),
        );
      }
    });
  }

  async handleWhatsAppNotification(
    users: UserResponseDto[],
    params: AlertVariableDTO,
  ): Promise<void> {
    users.map((usr) => {
      if (usr.phone) {
        this.whatsAppService.sendMessageToNumber(
          usr.phone.split('+')[1],
          NotificationMapper.toAlertNotificationTemplate(
            usr.firstName + usr.lastName,
            params,
          ),
        );
      }
    });
  }

  async handleEmailNotification(
    users: UserResponseDto[],
    params: AlertVariableDTO,
  ): Promise<void> {
    users.map((user) => {
      if (user.email) {
        this.sesClient.sendTemplateEmail(user.email, 'notificationTemplate', {
          userName: user.firstName,
          alertName: params.alertName,
          farmName: params.farmName,
          polyhouseName: params.polyhouseName,
          currentValues: params.currentValues,
          conditions: params.conditionsString,
        });
      }
    });
  }
}
