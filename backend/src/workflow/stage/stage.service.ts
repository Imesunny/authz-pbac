import {
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
  BadRequestException,
} from '@nestjs/common';
import { StageRepository } from '../repo/stage.repository';
import { StageEntity } from '../entity/stage.entity';
import { FarmService } from '@farm/farm.service';
import { WorkflowService } from '../workflow.service';
import { InstanceService } from '@workflow/instance/instance.service';
import { ReqUser } from '@auth/dto/login.auth.dto';

@Injectable()
export class StageService {
  constructor(
    private readonly stageRepository: StageRepository,
    private readonly farmService: FarmService,
    @Inject(forwardRef(() => WorkflowService))
    private readonly workflowService: WorkflowService,
    private readonly instanceService: InstanceService,
  ) {}

  async createStage(stage: Partial<StageEntity>): Promise<StageEntity> {
    try {
      const createdStage = await this.stageRepository.create(stage);
      return createdStage;
    } catch (error) {
      console.error('Failed to create stage:', error);
      throw error;
    }
  }

  async getAllStages(organisationId: string): Promise<StageEntity[]> {
    return this.stageRepository.findAll(organisationId);
  }

  async getDefaultStages(): Promise<StageEntity[]> {
    try {
      const defaultStages = await this.stageRepository.findDefaultStages();

      return defaultStages;
    } catch (error) {
      console.error('Service - Error getting default stages:', error);
      throw error;
    }
  }

  async getStageById(id: string): Promise<StageEntity> {
    const stage = await this.stageRepository.findById(id);
    if (!stage) {
      throw new NotFoundException(`Stage with ID ${id} not found`);
    }
    return stage;
  }

  async updateStage(
    id: string,
    stage: Partial<StageEntity>,
    currentUser: ReqUser,
  ): Promise<StageEntity> {
    try {
      const currentStage = await this.stageRepository.findById(id);
      if (!currentStage) {
        throw new NotFoundException(`Stage with ID ${id} not found`);
      }

      // Check if stage is being used in running or completed instances
      const { hasInstances, instances } =
        await this.instanceService.hasRunningOrCompletedInstancesWithStage(
          id,
          currentStage.organisationId || currentUser.organisationId,
        );

      if (hasInstances) {
        const runningCount = instances.filter(
          (instance) => instance.status === 'RUNNING',
        ).length;
        const completedCount = instances.filter(
          (instance) => instance.status === 'COMPLETED',
        ).length;

        let errorMessage = `Cannot update stage "${currentStage.name}" as it is being used in `;

        if (runningCount > 0 && completedCount > 0) {
          errorMessage += `${runningCount} running life cycle and ${completedCount} completed life cycle`;
        } else if (runningCount > 0) {
          errorMessage += `${runningCount} running life cycle`;
        } else {
          errorMessage += `${completedCount} completed life cycle`;
        }

        throw new BadRequestException(errorMessage);
      }

      const updatedStage = await this.stageRepository.update(id, stage);
      if (!updatedStage) {
        throw new NotFoundException(`Stage with ID ${id} not found`);
      }

      return updatedStage;
    } catch (error) {
      throw error;
    }
  }

  async deleteStage(id: string, organisationId: string): Promise<void> {
    try {
      const stage = await this.stageRepository.findById(id);
      if (!stage) {
        throw new NotFoundException(`Stage with ID ${id} not found`);
      }

      // Check if stage is being used in running or completed instances
      const { hasInstances, instances } =
        await this.instanceService.hasRunningOrCompletedInstancesWithStage(
          id,
          stage.organisationId || organisationId,
        );

      if (hasInstances) {
        const runningCount = instances.filter(
          (instance) => instance.status === 'RUNNING',
        ).length;
        const completedCount = instances.filter(
          (instance) => instance.status === 'COMPLETED',
        ).length;

        let errorMessage = `Cannot delete stage "${stage.name}" as it is being used in `;

        if (runningCount > 0 && completedCount > 0) {
          errorMessage += `${runningCount} running life cycle and ${completedCount} completed life cycle`;
        } else if (runningCount > 0) {
          errorMessage += `${runningCount} running life cycle`;
        } else {
          errorMessage += `${completedCount} completed life cycle`;
        }

        throw new BadRequestException(errorMessage);
      }

      await this.stageRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}
