import { Injectable } from '@nestjs/common';
import {
  BadRequestHTTPException,
  ConflictHTTPException,
  NotFoundHTTPException,
} from '@shared/error/error';
import { Types } from 'mongoose';
import { CreateStepDto, StepState } from './dto/step.dto';
import { StepDocument } from './entity/step.entity';
import { StepMapper } from './mapper/step.mapper';
import { StepRepository } from './repo/step.repository';

@Injectable()
export class StepService {
  constructor(private readonly repository: StepRepository) {}

  async create(dto: CreateStepDto) {
    const dataToSave = {
      ...dto,
      delay: dto.delay * 1000,
    };

    const existing = await this.repository.findByLabel(dataToSave.label);
    if (existing) {
      throw ConflictHTTPException(
        `Step with label "${dataToSave.label}" already exists`,
      );
    }

    const existingByComponentId =
      await this.repository.findByControlComponentId(
        dataToSave.controlComponentId,
      );

    if (existingByComponentId) {
      throw ConflictHTTPException(
        `Step with controlComponentId "${dataToSave.controlComponentId}" already exists`,
      );
    }

    if (dataToSave.supportedStates) {
      this.validateSupportedStates(dataToSave.supportedStates);
    }

    const step = await this.repository.create(dataToSave);
    return StepMapper.toResponseDto(step as StepDocument);
  }

  async findAll() {
    const steps = await this.repository.findAll();
    return steps.map(StepMapper.toResponseDto);
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw BadRequestHTTPException('Invalid step ID format');
    }

    const step = await this.repository.findById(id);
    if (!step) throw NotFoundHTTPException('Step not found');
    return StepMapper.toResponseDto(step as StepDocument);
  }

  async update(id: string, dto: CreateStepDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw BadRequestHTTPException('Invalid step ID format');
    }

    const existingStep = await this.repository.findById(id);
    if (!existingStep) {
      throw NotFoundHTTPException('Step not found');
    }

    const duplicate = await this.repository.findByLabel(dto.label);
    if (duplicate && duplicate._id.toString() !== id) {
      throw ConflictHTTPException(
        `Step with label "${dto.label}" already exists`,
      );
    }

    const duplicateByComponentId =
      await this.repository.findByControlComponentId(dto.controlComponentId);
    if (
      duplicateByComponentId &&
      duplicateByComponentId._id.toString() !== id
    ) {
      throw ConflictHTTPException(
        `Step with controlComponentId "${dto.controlComponentId}" already exists`,
      );
    }

    const dataToUpdate = {
      ...dto,
      delay: dto.delay * 1000,
    };

    this.validateSupportedStates(dataToUpdate.supportedStates);

    const step = await this.repository.update(id, dataToUpdate);
    if (!step) throw NotFoundHTTPException('Step not found');
    return StepMapper.toResponseDto(step as StepDocument);
  }

  async delete(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw BadRequestHTTPException('Invalid step ID format');
    }

    const existingStep = await this.repository.findById(id);
    if (!existingStep) {
      throw NotFoundHTTPException('Step not found');
    }

    return await this.repository.delete(id);
  }

  private validateSupportedStates(states: StepState[]) {
    if (new Set(states).size !== states.length) {
      throw BadRequestHTTPException('Duplicate states are not allowed');
    }
  }
}
