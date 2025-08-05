import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ActionType } from 'rule/const';
import { AutomationActionConfig } from './automation.action.entity';
import { NotificationActionConfig } from './notification.action.entity';

@Schema({ discriminatorKey: 'type' })
export class Action {
  @Prop({ enum: ActionType, required: true })
  type: ActionType;

  @Prop({ required: true })
  isActive: boolean;

  @Prop({ type: Object, required: true })
  config: NotificationActionConfig | AutomationActionConfig;
}

export const actionSchema = SchemaFactory.createForClass(Action);
