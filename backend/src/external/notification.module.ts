import { Module, forwardRef } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { NotificationService } from '@external/notification.service';
import { SlackClient } from '@external/slack/slack.client';
import { WhatsAppClient } from '@external/whats-app/whats.app.client';
import { SnsService } from '@shared/aws/sns.service';
import { UsersModule } from '@user/user.module';
import { CognitoService } from '@shared/aws/cognito.service';
import { SesClient } from '@external/ses/ses.client';
import { SnsClient } from '@external/sns/sns.client';
import { FarmModule } from '@farm/farm.module';
import { ConfigurationModule } from '@shared/configuration/configuration.module';
import { AlertModule } from '../rule/alert-config.module';
import { S3Service } from '@shared/aws/s3.service';
import { SensorModule } from '@sensor/sensor.module';
import { WhatsAppModule } from '@channel/whatsapp/whats-app.module';

@Module({
  imports: [
    forwardRef(() => UsersModule),
    forwardRef(() => FarmModule),
    forwardRef(() => SensorModule),
    ConfigurationModule,
    HttpModule,
    forwardRef(() => AlertModule),
    forwardRef(() => WhatsAppModule),
  ],
  providers: [
    NotificationService,
    SlackClient,
    WhatsAppClient,
    SnsService,
    CognitoService,
    SesClient,
    SnsClient,
    S3Service,
  ],
  exports: [
    NotificationService,
    SlackClient,
    WhatsAppClient,
    SnsService,
    CognitoService,
    SesClient,
    SnsClient,
    S3Service,
  ],
})
export class NotificationModule {}
