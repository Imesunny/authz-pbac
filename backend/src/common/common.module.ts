import { Global, Module } from '@nestjs/common';
import { S3Service } from '@shared/aws/s3.service';
import { FileService } from '@sensor/file.service';
import { ConfigurationService } from '@configuration/configuration.service';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import { OpenWeatherClient } from '@external/open-weather/open-weather.client';
import { FindOneQueryBuild } from '@database/prisma.find.builder';
import { HttpModule } from '@nestjs/axios';
import { CreateOneQueryBuild } from '@database/prisma.create.builder';
import { DeleteOneBuild } from '@database/prisma.delete.builder';
import { UpdateOneBuild } from '@database/prisma.update.builder';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaService } from '@database/prisma.service';
import { WhatsAppClient } from '@external/whats-app/whats.app.client';
import { SnsService } from '@shared/aws/sns.service';
import { SesClient } from '@external/ses/ses.client';
import { SlackClient } from '@external/slack/slack.client';
import { CognitoService } from '@shared/aws/cognito.service';
import { SnsClient } from '@external/sns/sns.client';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { Msg91Client } from '@shared/msg91/msg91.client';
import { ContextModule } from '@shared/context/context.module';
import { SqsService } from '@shared/aws/sqs.service';
import { LoggerService } from '@shared/logger/logger';
import { AddressMapper } from '@shared/mapper/address.mapper';
import { OrganisationRepo } from '@organisation/repo/organisatiom.repo';
import { OrganisationService } from '@organisation/organisation.service';
import { UserRepo } from '@user/repo/user.repo';
import { NotificationModule } from '@external/notification.module';
import { ChirpStackService } from '@shared/chirp-stack/chirp.stack.client';
import { AgroMonitoringClient } from '@shared/agro-monitoring/agro-monitoring.client';
import { ChirpStackServiceV2 } from '@shared/chirp-stack/chirp.stack.client.v2';
import { ChirpStackQueueResolverService } from '@shared/chirp-stack/chirp-stack-queue/chirp.stack.queue.resolver';
import { ChirpStackQueueRepository } from '@shared/chirp-stack/chirp-stack-queue/repo/chirp.stack.queue.repo';
import { MongooseModule } from '@nestjs/mongoose';
import { DownlinkCommandSchema } from '@shared/chirp-stack/chirp-stack-queue/entity/command.queueItem.entity';

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'DownlinkCommandQueueItem', schema: DownlinkCommandSchema },
    ]),
    HttpModule,
    EventEmitterModule.forRoot(),
    ContextModule,
    NotificationModule,
  ],
  providers: [
    LoggerService,
    SqsService,
    S3Service,
    FileService,
    ConfigurationService,
    PrismaQueryExecute,
    QueryBuilder,
    OpenWeatherClient,
    FindOneQueryBuild,
    CreateOneQueryBuild,
    DeleteOneBuild,
    UpdateOneBuild,
    PrismaRepository,
    PrismaService,
    FileService,
    WhatsAppClient,
    SnsService,
    SesClient,
    SlackClient,
    CognitoService,
    SnsClient,
    Msg91Client,
    OrganisationService,
    OrganisationRepo,
    AddressMapper,
    UserRepo,
    ChirpStackService,
    AgroMonitoringClient,
    ChirpStackServiceV2,
    ChirpStackQueueResolverService,
    ChirpStackQueueRepository,
  ],
  exports: [
    LoggerService,
    SqsService,
    UserRepo,
    S3Service,
    FileService,
    ConfigurationService,
    PrismaQueryExecute,
    QueryBuilder,
    OpenWeatherClient,
    FindOneQueryBuild,
    CreateOneQueryBuild,
    DeleteOneBuild,
    UpdateOneBuild,
    AddressMapper,
    PrismaService,
    PrismaRepository,
    FileService,
    WhatsAppClient,
    SnsService,
    SesClient,
    SlackClient,
    CognitoService,
    SnsClient,
    Msg91Client,
    ContextModule,
    HttpModule,
    EventEmitterModule,
    NotificationModule,
    ChirpStackService,
    AgroMonitoringClient,
    ChirpStackServiceV2,
    ChirpStackQueueResolverService,
    ChirpStackQueueRepository,
  ],
})
export class SharedModule {}
