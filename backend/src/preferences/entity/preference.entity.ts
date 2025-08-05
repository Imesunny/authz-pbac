import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { HydratedDocument } from 'mongoose';

export type PreferenceDocument = HydratedDocument<PreferenceEntity>;

@Schema({ collection: 'Preference' })
export class PreferenceEntity extends Document {
  @Prop()
  id: string;

  @Prop()
  parameterName: string;

  @Prop()
  parameterId: string;

  @Prop()
  defaultUnit: string;

  @Prop()
  userPreferredUnit: string;

  @Prop()
  organisationId: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const PreferenceSchema = SchemaFactory.createForClass(PreferenceEntity);
