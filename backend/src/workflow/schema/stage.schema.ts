import { Schema } from 'mongoose';

export const StageSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    type: {
      type: String,
      required: true,
      enum: [
        'Germination',
        'Nursery',
        'Vegetative',
        'Flowering/Fruiting',
        'Harvest',
      ],
    },
    farmId: { type: String, required: false },
    organisationId: { type: String, required: false },
    workflowId: { type: String, required: false },
    isDefault: { type: Boolean, default: false },
    createdBy: { type: String, required: true },
    updatedBy: { type: String, required: true },
  },
  {
    timestamps: true,
    collection: 'steps',
    versionKey: false,
  },
);
