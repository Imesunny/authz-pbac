import { Injectable } from '@nestjs/common';
import * as grpc from '@grpc/grpc-js';
import * as deviceGrpc from '@chirpstack/chirpstack-api/api/device_grpc_pb';
import * as devicePb from '@chirpstack/chirpstack-api/api/device_pb';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ChirpStackServiceV2 {
  private readonly deviceService: deviceGrpc.DeviceServiceClient;
  private readonly metadata: grpc.Metadata;

  constructor(private configService: ConfigService) {
    // Initialize the gRPC client
    this.deviceService = new deviceGrpc.DeviceServiceClient(
      'device-console.growloc.farm:8080',
      grpc.credentials.createSsl(),
    );

    // Set up authentication metadata
    this.metadata = new grpc.Metadata();
    this.metadata.set(
      'authorization',
      `Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJjaGlycHN0YWNrIiwiZXhwIjoxNzQ0MTA0OTg2LCJpc3MiOiJjaGlycHN0YWNrIiwic3ViIjoiMDUyNDRmMTItNmRhZi00ZTFmLTgzMTUtYzY2NzgzYTBhYjU2IiwidHlwIjoidXNlciJ9.2uB_0hPHJsCM86DZhOAiUzcgm2c4hvnaRWeI2Uw9krY`,
    );
  }

  async enqueueDownlink(
    devEui: string,
    data: string,
    fPort = 10,
    confirmed = false,
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const item = new devicePb.DeviceQueueItem();
      item.setDevEui(devEui);
      item.setFPort(fPort);
      item.setConfirmed(confirmed);
      item.setData(data);

      const enqueueReq = new devicePb.EnqueueDeviceQueueItemRequest();
      enqueueReq.setQueueItem(item);

      this.deviceService.enqueue(enqueueReq, this.metadata, (err, resp) => {
        if (err) {
          reject(err);
          return;
        }
        if (resp?.getId()) resolve(resp.getId());
      });
    });
  }
}
