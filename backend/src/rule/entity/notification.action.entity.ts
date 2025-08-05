import { Prop, Schema } from '@nestjs/mongoose';
import { SchemaFactory } from '@nestjs/mongoose';
import { ActionType, NotificationChannel } from 'rule/const';
import { Action } from './action.enitity';

export class NotificationActionConfig {
  deviceId?: string;
  channels: NotificationChannel[];
  subscribers: string[];
  periodicity: number;
}
@Schema()
export class NotificationAction extends Action {
  @Prop({
    type: String,
    enum: ActionType,
    default: ActionType.NOTIFICATION,
  })
  type: ActionType.NOTIFICATION;

  @Prop({
    required: true,
    type: NotificationActionConfig,
  })
  config: NotificationActionConfig;
}

export const NotificationActionSchema =
  SchemaFactory.createForClass(NotificationAction);
