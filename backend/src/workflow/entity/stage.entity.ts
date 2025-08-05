import { Document } from 'mongoose';
import { StepType } from '../dto/stage.dto';

export class StageEntity extends Document {
  id: string;

  name: string;

  description: string;

  type: StepType;

  farmId?: string;

  organisationId?: string;

  workflowId?: string;

  isDefault?: boolean;

  createdAt: Date;

  updatedAt: Date;

  createdBy: string;

  updatedBy: string;

  constructor(partial: Partial<StageEntity>) {
    super();
    Object.assign(this, partial);
  }
}
