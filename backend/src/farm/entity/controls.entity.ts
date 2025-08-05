import { AreaType } from '@farm/dto/const';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { DeviceWorkflowDocument } from 'device-workflow/entity/device-workflow.entity';
import { HydratedDocument, Types } from 'mongoose';

export type ControlDocument = HydratedDocument<Control>;
@Schema({ collection: 'Control' })
export class Control {
  @Prop()
  label?: string;

  @Prop()
  description?: string;

  @Prop()
  areaType: AreaType;

  @Prop()
  areaId: string;

  @Prop()
  areaName?: string;

  @Prop()
  polyhouseId: string;

  @Prop()
  farmId?: string;

  @Prop({ required: true })
  gpio: string;

  @Prop({ required: true })
  componentId: number;

  @Prop()
  deviceId?: string;

  @Prop()
  active?: boolean;

  @Prop()
  resetTime?: string;

  @Prop()
  setTime?: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'DeviceWorkflow',
    required: false,
  })
  workflow?: Types.ObjectId | any;
}

export const ControlSchema = SchemaFactory.createForClass(Control);
