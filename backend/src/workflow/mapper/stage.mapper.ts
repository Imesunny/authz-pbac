import {
  CreateStepDto,
  StepResponseDto,
  UpdateStepDto,
} from '@workflow/dto/stage.dto';
import { StageEntity } from '../entity/stage.entity';
import { ReqUser } from '@auth/dto/login.auth.dto';

export class StageMapper {
  static toCreateStage(
    dto: CreateStepDto,
    currentUser: ReqUser,
  ): Partial<StageEntity> {
    return {
      name: dto.name,
      description: dto.description,
      type: dto.type,
      farmId: dto.farmId || '',
      organisationId: dto.organisationId || currentUser.organisationId,
      workflowId: dto.workflowId || '',
      isDefault: dto.isDefault || false,
      createdBy: currentUser.idUser,
      updatedBy: currentUser.idUser,
    };
  }

  static toUpdateStage(
    dto: UpdateStepDto,
    userId: string,
  ): Partial<StageEntity> {
    return {
      ...(dto.name && { name: dto.name }),
      ...(dto.description !== undefined && { description: dto.description }),
      ...(dto.type && { type: dto.type }),
      ...(dto.workflowId !== undefined && { workflowId: dto.workflowId }),
      ...(dto.isDefault !== undefined && { isDefault: dto.isDefault }),
      updatedBy: userId,
    };
  }

  static toStageResponse(entity: StageEntity): StepResponseDto {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description,
      type: entity.type,
      farmId: entity.farmId,
      organisationId: entity.organisationId,
      workflowId: entity.workflowId,
      isDefault: entity.isDefault,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
