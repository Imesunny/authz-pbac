import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AuditAction } from 'audit-log/dto/create-audit-log.dto';
import { HydratedDocument } from 'mongoose';

export type AuditLogDocument = HydratedDocument<AuditLog>;

@Schema({ timestamps: { createdAt: 'performedAt', updatedAt: false } })
export class AuditLog {
  @Prop({ required: true })
  entityName: string;

  @Prop({ required: true })
  entityId: string;

  @Prop({
    required: true,
    enum: AuditAction,
  })
  action: string;

  @Prop({ type: Object })
  metadata: Record<string, any>;

  @Prop({ required: true })
  performedBy: string;

  @Prop()
  performedAt: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
