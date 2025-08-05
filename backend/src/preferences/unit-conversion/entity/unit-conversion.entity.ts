import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
  collection: 'unit_conversions',
})
export class UnitConversionEntity extends Document {
  @Prop({ required: true })
  from: string;

  @Prop({ required: true })
  to: string;

  @Prop({ required: true })
  formula: string;

  defaultParameters?: Record<string, any>;
}

export const UnitConversionSchema =
  SchemaFactory.createForClass(UnitConversionEntity);
