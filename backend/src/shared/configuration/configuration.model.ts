export class HttpConfig {
  port: number;
  cors: Cors;
}

class Cors {
  origin: string[];
}

export class DbConfig {
  url: string;
}

export class WhatsAppConfig {
  appId: string;
  appSecret: string;
  version: string;
  phoneNumberId: string;
  accessToken: string;
  tenantId: string;
  baseURL: string;
  token: string;
  templates: WhatsAppTemplates;
}

export class WebhookConfig {
  verifyToken: string;
}

export class WhatsAppTemplates {
  userAccountStatusInformed: string;
}

export class PusherConfig {
  appId: string;
  key: string;
  secret: string;
  cluster: string;
  useTLS: boolean;
}

export class SqsConfig {
  event: string;
  url: string;
  s3QueueURL: string;
  s3NetworkDeviceURL: string;
}

export class IotConfig {
  topic: string;
  endPoint: string;
}

export class CognitoConfig {
  userPoolId: string;
  clientId: string;
  region: string;
  authority: string;
}

export class S3Config {
  bucket: string;
  region: string;
}

export class SnsConfig {
  region: string;
  topic: string;
}

export class SlackConfig {
  accessToken: string;
  channel: string;
}

export class ServerConfig {
  url: string;
}

export class AppConfig {
  url: string;
}

export class FeConfig {
  login: string;
}

export class SensorS3Bucket {
  name: string;
}

export class OpenWeatherConfig {
  apiKey: string;
  url: string;
}

export class AgroConfig {
  apiKey: string;
  baseURL: string;
  version: string;
}

export class Ses {
  email: SesEmail;
  template: SesTemplate;
}

export class SesEmail {
  dlEmail: string;
}

export class SesTemplate {
  productApproval: string;
}

export class Msg91Config {
  apiKey: string;
  url: string;
}

export class chirpStack {
  api: chirpStackApi;
}

export class chirpStackApi {
  token: string;
  baseURL: string;
}

export class AWS {
  accessKeyID: string;
  secretAccessKey: string;
  region: string;
}
