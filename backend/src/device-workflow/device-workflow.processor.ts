import { Job, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { DeviceWorkflowRepository } from './repo/device-workflow.repo';
import { OnEvent } from '@nestjs/event-emitter';
import { ChirpStackService } from '@shared/chirp-stack/chirp.stack.client';
import { ControlRepository } from '@farm/device/repo/control.repo';

// @Processor('automation-queue', { concurrency: 2 })
let redisConfig = {
  connection: new IORedis('redis://localhost:6379', {
    maxRetriesPerRequest: null,
  }),
};

export class DeviceWorkflowProcessor {
  private workers = new Map<string, Worker>();

  constructor(
    private readonly automationSequenceRepo: DeviceWorkflowRepository,
    private readonly chirpStack: ChirpStackService,
    private readonly controlRepo: ControlRepository,
  ) {}

  async processAutomationStep(job: Job<any, any, string>): Promise<void> {
    const { step, automation } = job.data;

    // await new Promise((res) => setTimeout(res, step.delay));

    //  const controlDTO = data.control as UpdateControlDTO;
    //  controlDTO.setTime = data.schedule?.startTime as string;
    //  controlDTO.resetTime = data.schedule?.endTime as string;
    //  if (data.control) data.control.gpio = controlDTO.gpio as string;
    //  const device = await this.deviceService.getDevice(
    //    controlDTO.deviceId as string,
    //  );
    //  let res: Record<string, any> = {};
    //  const updatedControl = {
    //    ...control,
    //    ...data.control,
    //  } as ControlDocument;

    //  const result = await this.chirpStack.enqueueDownlinks(
    //     device.networkDevice.devEUI as string,
    //     ControlsMapper.fromUpdateControlToDownlinkCommand(
    //       data,
    //       undefined,
    //       updatedControl,
    //     ),

    //  const context = new DownlinkContext(devEUI);
    //  const downlinks = context?.encode(payloads);

    // const queueItemId = await this.chirpStack.enqueueDownlink(
    //   downlink.devEUI,
    //   downlink,
    // );

    console.log(
      `[Org: ${automation.orgId}] Executing Step: ${step.label} with state: ${step.state}, ${job.id}`,
    );

    if (Math.random() < 0.8) {
      return;
    }

    console.log(`Step "${step.label}" failed`);
    throw new Error(`Step "${step.label}" failed`);
  }

  getOrCreateWorker(queueName: string, handler: (job: Job) => Promise<void>) {
    if (!this.workers.has(queueName)) {
      const worker = new Worker(queueName, handler, {
        connection: redisConfig.connection,
      });
      this.workers.set(queueName, worker);
    }
    return this.workers.get(queueName)!;
  }
}
