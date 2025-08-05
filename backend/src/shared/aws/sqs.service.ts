import { Injectable, OnModuleInit } from '@nestjs/common';
import { Consumer, ConsumerOptions, SQSMessage } from 'sqs-consumer';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import {
  IOT_NETWORK_DEVICE_RECEIVED,
  SQS_NETWORK_DEVICE_EVT,
} from '@shared/utils/event.constant';
import { INVOICE_UPLOADED } from '../utils/constants';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class SqsService implements OnModuleInit {
  private readonly logger = new LoggerService(SqsService.name);

  constructor(
    private configurationService: ConfigurationService,
    private eventEmitter: EventEmitter2,
  ) {}

  async onModuleInit() {
    const queues: Consumer[] = [];
    const sqsIOTQueue = this.NewSqsConsumer({
      queueUrl: this.configurationService.sqs().url,
      handleMessage: async (message: SQSMessage) => {
        try {
          const body = message.Body;
          if (body) {
            await this.handleIOTSQSEvent(body);
          }
        } catch (err) {
          this.logger.Error(
            `caught error on emitting data received from SQS: ${err}`,
          );
        }
      },
    });

    const sqsS3Queue = Consumer.create({
      queueUrl: this.configurationService.sqs().s3QueueURL,
      handleMessage: async (message: SQSMessage) => {
        try {
          const body = message.Body;
          if (body) {
            await this.handleS3SQSEvent(body);
          }
        } catch (err) {
          this.logger.Error(
            `caught error on emitting data received from SQS: ${err}`,
          );
        }
      },
    });

    const sqsNetworkDevice = Consumer.create({
      queueUrl: this.configurationService.sqs().s3NetworkDeviceURL,
      handleMessage: async (message: SQSMessage) => {
        try {
          const body = message.Body;
          if (body) {
            await this.handleIOTSQSEvent(body);
          }
        } catch (err) {
          this.logger.Error(
            `caught error on emitting data received from SQS: ${err}`,
          );
        }
      },
    });

    queues.push(sqsS3Queue);
    queues.push(sqsIOTQueue);
    queues.push(sqsNetworkDevice);

    for (const queue of queues) {
      queue.on('error', (err) => {
        this.logger.Error(err.message);
      });

      queue.on('processing_error', (err) => {
        this.logger.Error(err.message);
      });

      queue.start();
    }
  }

  async handleIOTSQSEvent(body: string): Promise<void> {
    const receivedData = JSON.parse(body);
    this.logger.Log(
      `sqs msg received from iot : ${JSON.stringify(receivedData)}`,
    );

    this.eventEmitter.emit(SQS_NETWORK_DEVICE_EVT, receivedData);
  }

  async handleS3SQSEvent(body: string) {
    const receivedData = JSON.parse(body);
    this.logger.Log(`sqs msg received s3: ${JSON.stringify(receivedData)}`);

    if (
      receivedData?.Records[0]?.s3?.configurationId ===
        this.configurationService.sqs().event &&
      (receivedData?.Records[0]?.s3?.object?.key).includes(
        '/inventory-invoices/',
      )
    ) {
      return this.eventEmitter.emit(INVOICE_UPLOADED, receivedData.Records[0]);
    }

    let s3EventData;

    if (receivedData && receivedData.Message) {
      const rec = JSON.parse(receivedData.Message);
      if (
        rec.Records &&
        rec.Records.length &&
        rec.Records[0].eventSource === 'aws:s3'
      ) {
        s3EventData = { msg: receivedData, env: 'prod' };
      }
    }

    if (
      receivedData &&
      receivedData.Records &&
      receivedData.Records.length &&
      receivedData.Records[0].eventSource === 'aws:s3'
    ) {
      s3EventData = { msg: receivedData, env: 'stage' };
    }

    if (s3EventData) {
      // return this.eventEmitter.emit(TASK_COMMENT_IMAGE, s3EventData);
    }
  }

  async handleS3SQSNetworkEvent(message: SQSMessage) {
    this.eventEmitter.emit(IOT_NETWORK_DEVICE_RECEIVED, message);
  }

  NewSqsConsumer(options: ConsumerOptions) {
    return Consumer.create(options);
  }
}
