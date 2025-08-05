import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DOWNLINK_ACK_UPLINK_RECIEVED } from '@shared/utils/event.constant';
import {
  StepContext,
  StepDependency,
} from 'device-workflow/interfaces/step-dependencies.interface';

@Injectable()
export class DeviceAcknowledgmentDependency implements StepDependency {
  name = 'Device Acknowledgment';
  order: 5;

  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(context: StepContext): Promise<any> {
    // Return if no queueItemId (for testing or simulation)
    if (!context.queueItemId) {
      return;
    }

    // Create a promise that will be resolved when ACK is received
    return new Promise<void>((resolve, reject) => {
      // Store the resolver in the map
      const ackResolvers = new Map<string, () => void>();
      ackResolvers.set(context.queueItemId as string, resolve);

      const timeoutId = setTimeout(() => {
        ackResolvers.delete(context.queueItemId);
        reject(
          new Error(
            'Timeout: Device acknowledgment not received within 15 seconds',
          ),
        );
      }, 15000);

      // Set up event listener for this specific ACK
      const listener = async (payload: any) => {
        const downlinkId = payload?.object?.downlinkId;
        if (downlinkId === context.downlinkId) {
          clearTimeout(timeoutId);
          ackResolvers.delete(context.queueItemId);
          resolve();
          this.eventEmitter.off(DOWNLINK_ACK_UPLINK_RECIEVED, listener);
        }
      };

      // Register the listener
      this.eventEmitter.on(DOWNLINK_ACK_UPLINK_RECIEVED, listener);
    });
  }
}
