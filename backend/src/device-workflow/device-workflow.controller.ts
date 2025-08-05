import { FarmEntity } from '@farm/entity/farm.entity';
import { FarmService } from '@farm/farm.service';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { isValidMongoID } from '@shared/database/mng-utils';
import {
  BadRequestHTTPException,
  NotFoundHTTPException,
} from '@shared/error/error';
import { DeviceWorkflowService } from './device-workflow.service';
import {
  CreateDeviceWorkflowDto,
  DeviceWorkflowResponseDto,
  UpdateDeviceWorkflowDto,
} from './dto/device-workflow.dto';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { StepState } from './step/dto/step.dto';

@Controller('/device-workflow')
export class DeviceWorkflowController {
  constructor(
    private readonly deviceWorkflowService: DeviceWorkflowService,
    private readonly farmService: FarmService, // private readonly stepService: StepService,
  ) {}

  @Post()
  async createDeviceWorkflow(
    @Body() dto: CreateDeviceWorkflowDto,
    @Query('farmId') farmId: string,
  ): Promise<DeviceWorkflowResponseDto> {
    if (!farmId || farmId.trim() === '') {
      throw new BadRequestException('farmId is required');
    }

    const farm: FarmEntity = await this.farmService.getFarm(farmId);

    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }

    const workflow = await this.deviceWorkflowService.create({
      ...dto,
      farmId,
      orgId: farm.organisationId,
    });

    return workflow;
  }

  @Put(':id')
  async updateDeviceWorkflow(
    @Param('id') id: string,
    @Body() dto: UpdateDeviceWorkflowDto,
    @Query('farmId') farmId: string,
  ): Promise<DeviceWorkflowResponseDto> {
    if (!id?.trim()) {
      throw BadRequestHTTPException('Workflow ID is required');
    }

    if (!isValidMongoID(id)) {
      throw BadRequestHTTPException(
        `Invalid workflowId format. Must be a valid MongoDB ObjectId`,
      );
    }

    if (!farmId?.trim()) {
      throw BadRequestHTTPException('Farm ID is required');
    }

    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException(`Farm not found with id: ${farmId}`);
    }

    const updatedWorkflow = await this.deviceWorkflowService.update(id, {
      ...dto,
      farmId,
      orgId: farm.organisationId,
    });

    return updatedWorkflow;
  }

  @Get()
  async getWorkflowsByFarmId(
    @Query('farmId') farmId: string,
  ): Promise<DeviceWorkflowResponseDto[]> {
    if (!farmId?.trim()) {
      throw BadRequestHTTPException('farmId is required');
    }

    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException(`Farm not found with id: ${farmId}`);
    }

    return await this.deviceWorkflowService.getDeviceWorkflowsByFarmId(farmId);
  }

  @Post('run-workflow/:workflowId')
  async runWorkflowByControl(
    @Param('workflowId') workflowId: string,
    @Query('farmId') farmId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<{ message: string }> {
    if (!workflowId?.trim()) {
      throw BadRequestHTTPException('Workflow ID is required');
    }

    if (!isValidMongoID(workflowId)) {
      throw BadRequestHTTPException(
        'Invalid workflowId format. Must be a valid MongoDB ObjectId',
      );
    }

    if (!farmId?.trim()) {
      throw BadRequestHTTPException('Farm ID is required');
    }

    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException(`Farm not found with id: ${farmId}`);
    }

    return await this.deviceWorkflowService.runWorkflow(
      workflowId,
      farmId,
      currentUser,
    );
  }

  @Post('run-control')
  async runControlDirectly(
    @Body() dto: { controlId: string; state: StepState },
    @Query('farmId') farmId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<{ message: string }> {
    if (!dto.controlId?.trim()) {
      throw BadRequestHTTPException('Control ID is required');
    }

    if (!isValidMongoID(dto.controlId)) {
      throw BadRequestHTTPException(
        'Invalid controlId format. Must be a valid MongoDB ObjectId',
      );
    }

    if (!farmId?.trim()) {
      throw BadRequestHTTPException('Farm ID is required');
    }

    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException(`Farm not found with id: ${farmId}`);
    }

    return await this.deviceWorkflowService.runControlDirectly(
      dto.controlId,
      dto.state,
      farmId,
      currentUser,
    );
  }

  @Post('run-workflow-reverse/:workflowId')
  async runWorkflowInReverse(
    @Param('workflowId') workflowId: string,
    @Query('farmId') farmId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<{ message: string }> {
    if (!workflowId?.trim()) {
      throw BadRequestHTTPException('Workflow ID is required');
    }

    if (!isValidMongoID(workflowId)) {
      throw BadRequestHTTPException(
        'Invalid workflowId format. Must be a valid MongoDB ObjectId',
      );
    }

    if (!farmId?.trim()) {
      throw BadRequestHTTPException('Farm ID is required');
    }

    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw NotFoundHTTPException(`Farm not found with id: ${farmId}`);
    }

    return await this.deviceWorkflowService.runWorkflowInReverse(
      workflowId,
      farmId,
      currentUser,
    );
  }
}

// @Post(':workflowId/run')
// async runWorkflow(@Param('workflowId') id: string) {
//   await this.DeviceWorkflowService.runAutomation(id);
//   return { message: 'Workflow execution triggered' };
// }

// @Post(':workflowId/run')
// async runWorkflow(
//   @Param('workflowId') id: string,
//   @CurrentUser() currentUser: ReqUser,
// ) {
//   return await this.DeviceWorkflowService.runAutomation(id, currentUser);
// }
