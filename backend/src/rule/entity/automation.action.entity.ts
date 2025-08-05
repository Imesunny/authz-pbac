import { Prop, Schema } from '@nestjs/mongoose';
import { SchemaFactory } from '@nestjs/mongoose';
import { ActionType } from 'rule/const';
import { Action } from './action.enitity';

export class AutomationActionConfig {
  controlId: string;
  duration: number;
  isOn: boolean;
}
@Schema()
export class AutomationAction extends Action {
  @Prop({
    type: String,
    enum: ActionType,
    default: ActionType.AUTOMATION,
  })
  type: ActionType.AUTOMATION;

  @Prop({
    required: true,
    type: AutomationActionConfig,
  })
  config: AutomationActionConfig;
}

export const automationActionSchema =
  SchemaFactory.createForClass(AutomationAction);
