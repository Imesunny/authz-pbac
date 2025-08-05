import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ChirpStackService } from './chirp.stack.client';
import { ConfigurationModule } from '@configuration/configuration.module';
import {
  DownlinkCommandQueueItem,
  DownlinkCommandSchema,
} from './chirp-stack-queue/entity/command.queueItem.entity';
import { ChirpStackQueueRepository } from './chirp-stack-queue/repo/chirp.stack.queue.repo';

@Module({
  imports: [
    ConfigurationModule,
    MongooseModule.forFeature([
      {
        name: DownlinkCommandQueueItem.name,
        schema: DownlinkCommandSchema,
      },
    ]),
  ],
  providers: [ChirpStackService, ChirpStackQueueRepository],
  exports: [ChirpStackService, ChirpStackQueueRepository],
})
export class ChirpStackModule {}
