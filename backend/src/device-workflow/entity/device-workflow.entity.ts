import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  DependencyLabel,
  DependencyType,
} from 'device-workflow/config/workflow-dependency-rules';
import { Document, Types } from 'mongoose';
import { StepState } from '../step/dto/step.dto';

// export type DeviceWorkflowDocument = HydratedDocument<DeviceWorkflow>;

export interface WorkflowStep {
  stepId: string;
  label: string;
  sequence: number;
  controlId: string;
  state: StepState;
  dependencies?: StepDependency[];
}

export interface DeviceWorkflow {
  _id: Types.ObjectId;
  name: string;
  mainControlId: string;
  retryCount: number;
  farmId: string;
  orgId: string;
  steps: WorkflowStep[];
  createdAt: Date;
  updatedAt: Date;
}

@Schema()
class StepDependency {
  @Prop({
    required: true,
    enum: DependencyLabel,
    type: String,
  })
  label: DependencyLabel;

  @Prop({
    required: true,
    enum: DependencyType,
    type: String,
  })
  type: DependencyType;

  @Prop({ required: true, default: true })
  required: boolean;
}

@Schema()
class DeviceWorkflowStep {
  @Prop({ required: true })
  stepId: string;

  @Prop({ required: true })
  label: string;

  @Prop({ required: true })
  sequence: number;

  @Prop({ required: true })
  controlId: string;

  @Prop({
    required: true,
    enum: StepState,
    type: String,
  })
  state: StepState;

  @Prop({ type: [StepDependency], required: false })
  dependencies?: StepDependency[];
}

export const DeviceWorkflowStepSchema =
  SchemaFactory.createForClass(DeviceWorkflowStep);

@Schema({ timestamps: true })
export class DeviceWorkflow {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  mainControlId: string;

  @Prop({
    required: true,
    min: 1,
    max: 5,
  })
  retryCount: number;

  @Prop({ required: true })
  farmId: string;

  @Prop({ required: true })
  orgId: string;

  @Prop({
    type: [DeviceWorkflowStepSchema],
    required: true,
    default: [],
  })
  steps: DeviceWorkflowStep[];

  createdAt: Date;
  updatedAt: Date;
}

export type DeviceWorkflowDocument = DeviceWorkflow & Document;

export const DeviceWorkflowSchema =
  SchemaFactory.createForClass(DeviceWorkflow);
