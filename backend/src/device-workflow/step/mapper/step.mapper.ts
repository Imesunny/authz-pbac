import { StepResponseDto } from '../dto/step.dto';
import { StepDocument } from '../entity/step.entity';

export class StepMapper {
  static toResponseDto(doc: StepDocument): StepResponseDto {
    return {
      id: doc._id.toString(),
      label: doc.label,
      supportedStates: doc.supportedStates,
      delay: doc.delay / 1000,
      createdAt: doc.createdAt.getTime(),
      updatedAt: doc.updatedAt.getTime(),
      isActive: doc.isActive,
      isDefault: doc.isDefault ?? false,
      controlComponentId: doc.controlComponentId,
    };
  }
}
