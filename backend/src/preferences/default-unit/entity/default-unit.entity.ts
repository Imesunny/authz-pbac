import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { HydratedDocument } from 'mongoose';

export type DefaultUnitDocument = HydratedDocument<DefaultUnitEntity>;

@Schema({ collection: 'default_units' })
export class DefaultUnitEntity extends Document {
  @Prop({ required: true })
  parameterId: string;

  @Prop({ required: true })
  uiLabel: string;

  @Prop({ required: true })
  defaultUnit: string;
}

export const DefaultUnitSchema =
  SchemaFactory.createForClass(DefaultUnitEntity);
