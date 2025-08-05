import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Action } from './action.enitity';

export type RuleDocument = HydratedDocument<Rule>;

@Schema({ discriminatorKey: 'type' })
export class Rule {
  @Prop({ required: true })
  name: string;

  @Prop({ required: false })
  farmId: string;

  @Prop({ required: false })
  organisationId: string;

  @Prop({ required: false })
  sensors?: string[];

  @Prop({ required: false })
  polyhouseId?: string;

  @Prop({ type: Object, required: true })
  conditions: any;

  @Prop({ required: true })
  actions: Action[];

  @Prop({ required: true })
  isActive: boolean;

  @Prop()
  createdBy?: string;

  @Prop()
  updatedBy?: string;

  @Prop({ default: Date.now() })
  createdDate: number;

  @Prop({ default: Date.now() })
  updatedDate: number;

  @Prop()
  latestRun?: Date;
}

export const RuleSchema = SchemaFactory.createForClass(Rule);
