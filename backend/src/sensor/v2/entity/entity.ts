import { DeviceType } from '@farm/dto/device.v2.dto';
import { Expose } from 'class-transformer';
import { IsString, IsNumber } from 'class-validator';
export class SensorNodeDeviceDataV2DTO {
  @IsString()
  @Expose()
  firmwareVersion: string;

  @IsString()
  @Expose()
  hardwareVersion: string;

  @IsString()
  @Expose()
  deviceType: DeviceType;

  @IsString()
  @Expose()
  payloadType: string;

  @IsNumber()
  @Expose()
  soilNitrogen: number;

  @IsNumber()
  @Expose()
  soilPhosphorous: number;

  @IsNumber()
  @Expose()
  soilPotassium: number;

  @IsNumber()
  @Expose()
  soilHumidity: number;

  @IsNumber()
  @Expose()
  soilTemperature: number;

  @IsNumber()
  @Expose()
  soilPH: number;

  @IsNumber()
  @Expose()
  soilEC: number;

  @IsNumber()
  @Expose()
  weatherTemperature: number;

  @IsNumber()
  @Expose()
  weatherHumidity: number;

  @IsNumber()
  @Expose()
  timestamp: number;

  @IsNumber()
  @Expose()
  co2: number;

  @IsNumber()
  @Expose()
  light: number;
}

export class SensorDataV2Payload {
  applicationID: string;
  applicationName: string;
  deviceName: string;
  devEUI: string;
  rxInfo: {
    gatewayID: string;
    time: string | null;
    timeSinceGPSEpoch: string | null;
    rssi: number;
    loRaSNR: number;
    channel: number;
    rfChain: number;
    board: number;
    antenna: number;
    location: {
      latitude: number;
      longitude: number;
      altitude: number;
      source: string;
      accuracy: number;
    };
    fineTimestampType: string;
    context: string;
    uplinkID: string;
    crcStatus: string;
  }[];
  txInfo: {
    frequency: number;
    modulation: string;
    loRaModulationInfo: {
      bandwidth: number;
      spreadingFactor: number;
      codeRate: string;
      polarizationInversion: boolean;
    };
  };
  adr: boolean;
  dr: number;
  fCnt: number;
  fPort: number;
  data: string;
  object: Record<string, any>;
  tags: Record<string, any>;
  confirmedUplink: boolean;
  devAddr: string;
  publishedAt: string;
  deviceProfileID: string;
  deviceProfileName: string;
  downlinkId?: number;
  queueItemId?: string;
  deduplicationId?: string;
  deviceInfo: {
    tenantId: string;
    tenantName: string;
    applicationId: string;
    applicationName: string;
    deviceProfileId: string;
    deviceProfileName: string;
    deviceName: string;
    devEui: string;
    deviceClassEnabled: string;
    tags: Record<string, any>;
  };
}
