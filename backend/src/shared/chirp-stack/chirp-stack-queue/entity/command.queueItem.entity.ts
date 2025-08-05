import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum CommandState {
  QUEUED = 'QUEUED',
  SENT_TO_CHIRPSTACK = 'SENT_TO_CHIRPSTACK',
  SENT_TO_DEVICE = 'SENT_TO_DEVICE',
  ACK_RECEIVED = 'ACK_RECEIVED',
  ACK_FAILED = 'ACK_FAILED',
  COMPLETED = 'COMPLETED',
  TIMED_OUT = 'TIMED_OUT',
}

export class MetaData {
  [key: string]: any;
}

@Schema({ timestamps: true })
export class DownlinkCommandQueueItem extends Document {
  @Prop({})
  queueItemId: string;

  @Prop({})
  deduplicationId: string;

  @Prop({ required: true })
  devEUI: string;

  @Prop({ enum: CommandState, default: CommandState.QUEUED })
  state?: CommandState;

  @Prop({ type: MetaData })
  metadata?: MetaData;
}

export const DownlinkCommandSchema = SchemaFactory.createForClass(
  DownlinkCommandQueueItem,
);
