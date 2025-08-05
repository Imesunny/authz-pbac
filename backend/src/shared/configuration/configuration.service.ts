import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';
import {
  DbConfig,
  WhatsAppConfig,
  WebhookConfig,
  PusherConfig,
  HttpConfig,
  SqsConfig,
  CognitoConfig,
  IotConfig,
  S3Config,
  SnsConfig,
  SlackConfig,
  ServerConfig,
  FeConfig,
  SensorS3Bucket,
  OpenWeatherConfig,
  AgroConfig,
  Ses,
  Msg91Config,
  AppConfig,
  chirpStack,
  AWS,
} from './configuration.model';

@Injectable()
export class ConfigurationService {
  constructor(private configService: ConfigService) {}

  http = (): HttpConfig => this.configService.getOrThrow<HttpConfig>('http');

  database = (): DbConfig => this.configService.getOrThrow<DbConfig>('db');

  whatsApp = (): WhatsAppConfig =>
    this.configService.getOrThrow<WhatsAppConfig>('whatsApp');

  webhook = (): WebhookConfig =>
    this.configService.getOrThrow<WebhookConfig>('webhook');

  pusher = (): PusherConfig =>
    this.configService.getOrThrow<PusherConfig>('pusher');

  sqs = (): SqsConfig => this.configService.getOrThrow<SqsConfig>('sqs');

  iot = (): IotConfig => this.configService.getOrThrow<IotConfig>('iot');

  cognito = (): CognitoConfig =>
    this.configService.getOrThrow<CognitoConfig>('cognito');

  s3 = (): S3Config => this.configService.getOrThrow<S3Config>('s3');

  sns = (): SnsConfig => this.configService.getOrThrow<SnsConfig>('sns');

  slack = (): SlackConfig =>
    this.configService.getOrThrow<SlackConfig>('slack');

  server = (): ServerConfig =>
    this.configService.getOrThrow<ServerConfig>('server');

  app = (): AppConfig => this.configService.getOrThrow('app');

  feUrl = (): FeConfig => this.configService.getOrThrow<FeConfig>('feUrl');
  sensorS3Bucket = (): SensorS3Bucket =>
    this.configService.getOrThrow<SensorS3Bucket>('sensorS3Bucket');

  openWeather = () =>
    this.configService.getOrThrow<OpenWeatherConfig>('openWeather');

  agro = (): AgroConfig => this.configService.getOrThrow<AgroConfig>('agro');

  ses = (): Ses => this.configService.getOrThrow<Ses>('ses');

  chirpStack = (): chirpStack =>
    this.configService.getOrThrow<chirpStack>('chirpStack');

  isProd = (): boolean => this.configService.getOrThrow<boolean>('IsProd');

  msg91 = () => this.configService.getOrThrow<Msg91Config>('msg91');

  aws = (): AWS => this.configService.getOrThrow<AWS>('aws');

  apiKey = () => this.configService.getOrThrow<string>('apiKey');

  userId = () => this.configService.getOrThrow<string>('userId');
}
