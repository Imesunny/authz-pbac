import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { StageEntity } from '../entity/stage.entity';
import { StepType } from '@workflow/dto/stage.dto';

@Injectable()
export class StageRepository {
  private readonly logger = new Logger(StageRepository.name);

  constructor(
    @InjectModel('Step')
    private readonly stageModel: Model<StageEntity>,
  ) {}

  async create(stage: Partial<StageEntity>): Promise<StageEntity> {
    try {
      if (!stage || Object.keys(stage).length === 0) {
        throw new Error('Stage data is empty');
      }

      const createdStage = new this.stageModel(stage);
      const savedStage = await createdStage.save();
      return savedStage;
    } catch (error) {
      console.error('Repository - Failed to create stage:', {
        error: error.message,
        stack: error.stack,
        stage,
      });
      throw error;
    }
  }

  async findAll(organisationId: string): Promise<StageEntity[]> {
    return this.stageModel.find({ organisationId }).exec();
  }

  async findById(id: string): Promise<StageEntity | null> {
    return this.stageModel.findById(id).exec();
  }

  async findDefaultStages(): Promise<StageEntity[]> {
    try {
      return this.stageModel
        .find({
          isDefault: true,
        })
        .exec();
    } catch (error) {
      throw error;
    }
  }

  async update(
    id: string,
    stage: Partial<StageEntity>,
  ): Promise<StageEntity | null> {
    return this.stageModel.findByIdAndUpdate(id, stage, { new: true }).exec();
  }

  async delete(id: string): Promise<void> {
    await this.stageModel.findByIdAndDelete(id).exec();
  }

  async findByNameAndType(
    name: string,
    type: StepType,
    organisationId: string,
  ): Promise<StageEntity | null> {
    return this.stageModel
      .findOne({
        name,
        type,
        organisationId,
      })
      .exec();
  }
}
