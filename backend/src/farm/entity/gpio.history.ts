import { GPIOHistoryType, GPIOKeys } from '@farm/dto/const';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'GPIOHistory' })
export class GPIOHistory {
  @Prop({ type: String, enum: Object.values(GPIOHistoryType) })
  type: GPIOHistoryType;

  @Prop({ type: String, enum: Object.values(GPIOKeys) })
  gpio: GPIOKeys;

  @Prop({ type: String })
  deviceId: string;

  @Prop({ type: Object })
  value: any;

  @Prop({ type: String })
  createdBy: string;

  @Prop({ default: new Date() })
  createdOn?: Date;
}

export const GPIOHistorySchema = SchemaFactory.createForClass(GPIOHistory);
