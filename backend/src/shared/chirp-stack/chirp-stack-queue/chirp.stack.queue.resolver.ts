import { Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import { ChirpStackQueueRepository } from './repo/chirp.stack.queue.repo';
import {
  CommandState,
  DownlinkCommandQueueItem,
} from './entity/command.queueItem.entity';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import {
  DOWNLINK_ACK_RECIEVED,
  DOWNLINK_ACK_UPLINK_RECIEVED,
  DOWNLINK_QUEUE_ITEM,
  COMMIT_CONFIGURATION,
} from '@shared/utils/event.constant';
import { SensorDataV2Payload } from '@sensor/v2/entity/entity';
import { CreateQueueItemDTO } from './dto/command.queueItem.dto';
import { DeviceQueueItemDTO, DeviceQueuePayload } from '../chirp.stack.dto';
import { ChirpStackService } from '../chirp.stack.client';
import { toId } from '@shared/database/mng-utils';
import { ObjectId } from 'mongodb';
import { delay } from '@shared/utils/utils';
@Injectable()
export class ChirpStackQueueResolverService {
  private readonly logger = new Logger(ChirpStackQueueResolverService.name);
  private timeoutMap: Map<string, NodeJS.Timeout> = new Map();
  private queueMap: Map<
    string,
    { queueItem: DownlinkCommandQueueItem; downlink: DeviceQueuePayload }[]
  > = new Map();
  private readonly TIMEOUT_DURATION = 20000; // 30 seconds

  constructor(
    @Inject(forwardRef(() => ChirpStackService))
    private readonly chirpStack: ChirpStackService,
    private readonly queueRepo: ChirpStackQueueRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {
    this.timeoutMap = new Map();
  }

  async processDownlink(
    downlink: DeviceQueueItemDTO,
  ): Promise<DownlinkCommandQueueItem> {
    const queueItem = new CreateQueueItemDTO();
    queueItem.state = CommandState.QUEUED;
    queueItem.devEUI = downlink.payload.devEUI;
    queueItem.metadata = {};
    if (downlink.control) {
      queueItem.metadata.control = downlink.control;
    }
    if (downlink.config) {
      queueItem.metadata.config = downlink.config;
    }

    const item = await this.queueRepo.create(queueItem);
    const queue = this.queueMap.get(queueItem.devEUI);
    if (!queue) {
      this.queueMap.set(queueItem.devEUI, []);
      await this.setTimeoutForItem(item, downlink.payload);
    } else if (queue.length === 0 && !this.timeoutMap.get(item.devEUI)) {
      await this.setTimeoutForItem(item, downlink.payload);
    } else {
      queue.push({
        queueItem: item,
        downlink: downlink.payload,
      });
    }
    this.logger.log(`added item to queue: ${queueItem.queueItemId}`);
    return item;
  }
  async setTimeoutForItem(
    queueItem: DownlinkCommandQueueItem,
    downlink: DeviceQueuePayload,
  ): Promise<void> {
    const queueItemId = await this.chirpStack.enqueueDownlink(
      downlink.devEUI,
      downlink,
    );
    queueItem.queueItemId = queueItemId;
    queueItem.state = CommandState.SENT_TO_CHIRPSTACK;
    await this.queueRepo.updateQueueItemById(
      toId(queueItem._id as ObjectId),
      queueItem,
    );
    const timeout = setTimeout(async () => {
      await this.handleTimeout(queueItem);
    }, this.TIMEOUT_DURATION);

    this.timeoutMap.set(queueItem.devEUI, timeout);
    this.logger.log(`set timeout for item: ${queueItem.queueItemId}`);
  }

  private async handleTimeout(
    queueItem: DownlinkCommandQueueItem,
  ): Promise<void> {
    try {
      const item = await this.queueRepo.findById(
        toId(queueItem._id as ObjectId),
      );
      if (item) {
        queueItem.state = CommandState.TIMED_OUT;
        queueItem.metadata = {
          control: item.metadata?.control,
          config: item.metadata?.config,
        };
      }
      // this.eventEmitter.emit(COMMIT_CONFIGURATION, queueItem);
      this.eventEmitter.emit(DOWNLINK_QUEUE_ITEM, queueItem);
      await this.queueRepo.deleteById(toId(queueItem._id as ObjectId));
      this.timeoutMap.delete(queueItem.devEUI);
      const queue = this.queueMap.get(queueItem.devEUI);
      if (queue && queue.length > 0) {
        const nextItem = queue.shift();
        if (nextItem) {
          await delay(3);
          await this.setTimeoutForItem(nextItem.queueItem, nextItem.downlink);
        }
      }

      this.logger.log(`item timed out: ${queueItem.queueItemId}`);
    } catch (error) {
      this.logger.error(
        `error handling timeout for ${queueItem.queueItemId}: ${error.message}`,
      );
    }
  }

  async clearTimeout(devEUI: string): Promise<void> {
    const timeout = this.timeoutMap.get(devEUI);
    if (timeout) {
      clearTimeout(timeout);
      this.timeoutMap.delete(devEUI);
      this.logger.log(`cleared timeout for item: ${devEUI}`);
    }
  }

  @OnEvent(DOWNLINK_ACK_RECIEVED)
  async handleDownlinkAckReceived(payload: SensorDataV2Payload): Promise<void> {
    if (payload.queueItemId && payload.downlinkId) {
      try {
        const queueItem = await this.queueRepo.updateQueueItem(
          payload.queueItemId,
          {
            state: CommandState.SENT_TO_DEVICE,
          },
        );
      } catch (error) {
        this.logger.error(`Error updating queue item: ${error.message}`);
      }
    }
    // else if (payload.queueItemId && !payload.downlinkId) {
    //   if (payload.deduplicationId) {
    //     const queueItem = await this.queueRepo.updateQueueItem(
    //       payload.queueItemId,
    //       {
    //         state: CommandState.ACK_RECEIVED,
    //         deduplicationId: payload.deduplicationId,
    //       },
    //     );
    //   }
    // else {
    //   const queueItem = await this.queueRepo.updateQueueItem(
    //     payload.queueItemId,
    //     {
    //       state: CommandState.ACK_FAILED,
    //     },
    //   );
    // }
    // }
  }

  @OnEvent(DOWNLINK_ACK_UPLINK_RECIEVED)
  async handleDownlinkAckUplinkReceived(
    payload: SensorDataV2Payload,
  ): Promise<void> {
    if (payload.deduplicationId) {
      const queueItem = await this.queueRepo.findByDeDuplicationId(
        payload.deduplicationId,
      );
      if (queueItem) {
        const updatedItem = await this.queueRepo.updateQueueItem(
          queueItem.queueItemId,
          {
            state: CommandState.COMPLETED,
          },
        );
        this.eventEmitter.emit(COMMIT_CONFIGURATION, updatedItem);
        // this.eventEmitter.emit(DOWNLINK_QUEUE_ITEM, updatedItem);

        await this.queueRepo.deleteById(toId(queueItem._id as ObjectId));
        this.clearTimeout(queueItem.devEUI);
        const queue = this.queueMap.get(queueItem.devEUI);
        if (queue && queue.length > 0) {
          const nextItem = queue.shift();
          if (nextItem) {
            await delay(3);
            await this.setTimeoutForItem(nextItem.queueItem, nextItem.downlink);
          }
        }
      } else {
        const queueItem = await this.queueRepo.findDeviceLatestQueueItem(
          payload.deviceInfo?.devEui as string,
        );
        if (queueItem) {
          const updatedItem = await this.queueRepo.updateQueueItem(
            queueItem.queueItemId,
            {
              state: CommandState.COMPLETED,
            },
          );
          await this.queueRepo.deleteById(toId(queueItem._id as ObjectId));
          this.eventEmitter.emit(COMMIT_CONFIGURATION, updatedItem);
          // this.eventEmitter.emit(DOWNLINK_QUEUE_ITEM, updatedItem);
          this.clearTimeout(queueItem.devEUI);
          const queue = this.queueMap.get(queueItem.devEUI);
          if (queue && queue.length > 0) {
            const nextItem = queue.shift();
            if (nextItem) {
              await delay(3);
              await this.setTimeoutForItem(
                nextItem.queueItem,
                nextItem.downlink,
              );
            }
          }
        }
      }
    } else {
      const queueItem = await this.queueRepo.findDeviceLatestQueueItem(
        payload.devEUI,
      );
      if (queueItem) {
        const updatedItem = await this.queueRepo.updateQueueItem(
          queueItem.queueItemId,
          {
            state: CommandState.COMPLETED,
          },
        );
        await this.queueRepo.deleteById(toId(queueItem._id as ObjectId));
        this.eventEmitter.emit(COMMIT_CONFIGURATION, updatedItem);
        // this.eventEmitter.emit(DOWNLINK_QUEUE_ITEM, updatedItem);
        this.clearTimeout(queueItem.devEUI);
        const queue = this.queueMap.get(queueItem.devEUI);
        if (queue && queue.length > 0) {
          const nextItem = queue.shift();
          if (nextItem) {
            await delay(3);
            await this.setTimeoutForItem(nextItem.queueItem, nextItem.downlink);
          }
        }
      }
    }
  }
}
