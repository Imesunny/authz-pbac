import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { StepState } from '../dto/step.dto';

export interface Step {
  _id: Types.ObjectId;
  label: string;
  supportedStates: StepState[];
  delay: number;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  isDefault: boolean;
  controlComponentId: number;
}

@Schema({ timestamps: true })
export class DeviceWorkflowStep implements Step {
  _id: Types.ObjectId;

  @Prop({ required: true })
  label: string;

  @Prop({
    type: [String],
    required: true,
    enum: Object.values(StepState),
  })
  supportedStates: StepState[];

  @Prop({ required: true })
  delay: number;

  @Prop({ required: true })
  controlComponentId: number;

  @Prop({ required: true, default: true })
  isActive: boolean;

  @Prop({ required: false, default: false })
  isDefault: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export type StepDocument = Step & Document;
export const StepSchema = SchemaFactory.createForClass(DeviceWorkflowStep);
