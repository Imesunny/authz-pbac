import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { StageService } from './stage.service';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import {
  CreateStepDto,
  UpdateStepDto,
  StepResponseDto,
  StepType,
} from '../dto/stage.dto';
import { StageMapper } from '../mapper/stage.mapper';

@Controller('workflow')
export class StageController {
  constructor(private readonly stageService: StageService) {}

  @Post('stages')
  @HttpCode(HttpStatus.CREATED)
  async createStage(
    @Body() createStepDto: CreateStepDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<StepResponseDto> {
    try {
      if (!createStepDto || Object.keys(createStepDto).length === 0) {
        throw new BadRequestException('CreateStepDto is empty');
      }

      const mappedStage = StageMapper.toCreateStage(createStepDto, currentUser);

      const stage = await this.stageService.createStage(mappedStage);
      const response = StageMapper.toStageResponse(stage);

      return response;
    } catch (error) {
      console.error('Failed:', error);
      throw error;
    }
  }

  @Get('stages')
  @HttpCode(HttpStatus.OK)
  async getAllStages(
    @CurrentUser() currentUser: ReqUser,
  ): Promise<StepResponseDto[]> {
    const stages = await this.stageService.getAllStages(
      currentUser.organisationId,
    );

    // Define the sort order based on StepType enum
    const typeOrder = {
      [StepType.GERMINATION]: 1,
      [StepType.NURSERY]: 2,
      [StepType.VEGETATIVE]: 3,
      [StepType.FLOWERING_FRUITING]: 4,
      [StepType.HARVEST]: 5,
    };

    // Sort stages by type order, then by name
    const sortedStages = stages.sort((a, b) => {
      const aOrder = typeOrder[a.type] || 999;
      const bOrder = typeOrder[b.type] || 999;

      if (aOrder !== bOrder) {
        return aOrder - bOrder;
      }

      // If same type, sort by name alphabetically
      return a.name.localeCompare(b.name);
    });

    return sortedStages.map((stage) => StageMapper.toStageResponse(stage));
  }

  // Add this new endpoint for default stages only
  @Get('stages/default')
  @HttpCode(HttpStatus.OK)
  async getDefaultStages(): Promise<StepResponseDto[]> {
    try {
      const defaultStages = await this.stageService.getDefaultStages();

      // Define the sort order based on StepType enum
      const typeOrder = {
        [StepType.GERMINATION]: 1,
        [StepType.NURSERY]: 2,
        [StepType.VEGETATIVE]: 3,
        [StepType.FLOWERING_FRUITING]: 4,
        [StepType.HARVEST]: 5,
      };

      // Sort default stages by type order, then by name
      const sortedStages = defaultStages.sort((a, b) => {
        const aOrder = typeOrder[a.type] || 999;
        const bOrder = typeOrder[b.type] || 999;

        if (aOrder !== bOrder) {
          return aOrder - bOrder;
        }

        // If same type, sort by name alphabetically
        return a.name.localeCompare(b.name);
      });

      const response = sortedStages.map((stage) =>
        StageMapper.toStageResponse(stage),
      );

      return response;
    } catch (error) {
      throw error;
    }
  }

  @Get('stages/:id')
  @HttpCode(HttpStatus.OK)
  async getStageById(@Param('id') id: string): Promise<StepResponseDto> {
    const stage = await this.stageService.getStageById(id);
    return StageMapper.toStageResponse(stage);
  }

  @Put('stages/:id')
  @HttpCode(HttpStatus.OK)
  async updateStage(
    @Param('id') id: string,
    @Body() updateStepDto: UpdateStepDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<StepResponseDto> {
    try {
      const stage = await this.stageService.updateStage(
        id,
        StageMapper.toUpdateStage(updateStepDto, currentUser.idUser),
        currentUser,
      );

      return StageMapper.toStageResponse(stage);
    } catch (error) {
      throw error;
    }
  }

  @Delete('stages/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteStage(
    @Param('id') id: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<void> {
    try {
      await this.stageService.deleteStage(id, currentUser.organisationId);
    } catch (error) {
      throw error;
    }
  }
}
