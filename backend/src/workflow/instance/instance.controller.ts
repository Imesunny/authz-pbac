import {
  Controller,
  Body,
  Get,
  Post,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
} from '@nestjs/common';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import {
  CreateWorkflowInstanceDto,
  CreateWorkflowInstancesBatchDto,
  MoveWorkflowInstanceStepsDto,
  PlantPhysiologyDTO,
  StartWorkflowInstanceDto,
  UpdatePlantPhysiologyDTO,
  UpdateWorkflowInstanceDto,
  WorkflowInstanceResponseDto,
} from '@workflow/dto/instance.dto';
import { InstanceService } from '@workflow/instance/instance.service';
import { WorkflowInstanceMapper } from '@workflow/mapper/instance.mapper';
import { InventoryService } from '@inventory/inventory.service';
import { TaskService } from '@tasks/tasks.service';
import { FarmService } from '@farm/farm.service'; // Add this import
import { InstanceStatus } from '@workflow/entity/instance.entity';

@Controller('workflow')
export class InstanceController {
  constructor(
    private readonly instanceService: InstanceService,
    private readonly inventoryService: InventoryService,
    private readonly taskService: TaskService,
    private readonly farmService: FarmService, // Add this injection
  ) {}

  @Post(':polyhouseId/instance')
  @HttpCode(HttpStatus.CREATED)
  async addWorkflowInstance(
    @Param('polyhouseId') polyhouseId: string,
    @Body() instance: CreateWorkflowInstanceDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowInstanceResponseDto> {
    const isFarmOpen = await this.farmService.validateIsFarmTypeOpen(
      polyhouseId,
    );
    const workflowInstanceEntity =
      await this.instanceService.addWorkflowInstance(
        WorkflowInstanceMapper.toCreateInstance(instance, currentUser),
        currentUser,
        isFarmOpen,
      );
    if (workflowInstanceEntity?.inventoryId) {
      const inv = await this.inventoryService.getInventoryWithProduct(
        workflowInstanceEntity.inventoryId,
      );
      return {
        ...WorkflowInstanceMapper.toWorkflowInstanceResponse(
          workflowInstanceEntity,
        ),
        inventory: inv,
      };
    }
    return WorkflowInstanceMapper.toWorkflowInstanceResponse(
      workflowInstanceEntity,
    );
  }

  @Get(':polyhouseId/instances')
  @HttpCode(HttpStatus.OK)
  async getAllWorkflowInstance(
    @Param('polyhouseId') polyhouseId: string,
  ): Promise<WorkflowInstanceResponseDto[]> {
    const workflowInstances = await this.instanceService.getAllWorkflowInstance(
      polyhouseId,
    );

    // Define the sort order for status (lower number = higher priority)
    const getStatusPriority = (status: string): number => {
      switch (status?.toUpperCase()) {
        case InstanceStatus.RUNNING:
          return 1;
        case InstanceStatus.DRAFT:
          return 2;
        case InstanceStatus.COMPLETED:
          return 3;
        case InstanceStatus.TERMINATED:
          return 4;
        default:
          return 999;
      }
    };

    // Sort instances by status priority, then by creation date
    const sortedInstances = workflowInstances.sort((a, b) => {
      const aOrder = getStatusPriority(a.status);
      const bOrder = getStatusPriority(b.status);

      if (aOrder !== bOrder) {
        return aOrder - bOrder;
      }

      // If same status, sort by creation date (newest first)
      return (
        new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
      );
    });

    const response = [];
    for (const instance of sortedInstances) {
      if (instance.inventoryId) {
        const inv = await this.inventoryService.getInventoryWithProduct(
          instance.inventoryId,
        );
        response.push({
          ...WorkflowInstanceMapper.toWorkflowInstanceResponse(instance),
          inventory: inv,
        });
      } else {
        response.push(
          WorkflowInstanceMapper.toWorkflowInstanceResponse(instance),
        );
      }
    }
    return response;
  }

  @Get('farms/:farmId/instances')
  @HttpCode(HttpStatus.OK)
  async getAllFarmWorkflowInstance(
    @Param('farmId') farmId: string,
  ): Promise<WorkflowInstanceResponseDto[]> {
    const workflowInstances =
      await this.instanceService.getAllFarmWorkflowInstance(farmId);
    const response = [];
    for (const instance of workflowInstances) {
      response.push(
        WorkflowInstanceMapper.toWorkflowInstanceResponse(instance),
      );
    }
    return response;
  }

  @Get(':polyhouseId/instances/:workflowInstanceId')
  @HttpCode(HttpStatus.OK)
  async getOneWorkflowInstance(
    @Param('workflowInstanceId') workflowInstanceId: string,
  ): Promise<WorkflowInstanceResponseDto> {
    const workflowInstance = await this.instanceService.getOneWorkflowInstance(
      workflowInstanceId,
    );

    let taskTotalCost = 0;

    const lifeCycleTasks = await this.taskService.getTaskByWorkFlowId(
      workflowInstance.workflowInstanceId,
    );
    if (lifeCycleTasks.length > 0) {
      for (const task of lifeCycleTasks) {
        taskTotalCost += task.inventoryCost || 0;
      }
    }

    const workFlowInstanceDTO =
      WorkflowInstanceMapper.toWorkflowInstanceResponse(workflowInstance);

    if (workflowInstance.inventoryId) {
      const inv = await this.inventoryService.getInventoryWithProduct(
        workflowInstance.inventoryId,
      );
      return {
        ...workFlowInstanceDTO,
        inventory: inv,
        taskTotalCost,
      };
    } else {
      return {
        ...workFlowInstanceDTO,
        taskTotalCost,
      };
    }
  }

  @Put(':polyhouseId/instances/:workflowInstanceId')
  @HttpCode(HttpStatus.OK)
  async updateWorkflowInstance(
    @Param('polyhouseId') polyhouseId: string,
    @Param('workflowInstanceId') workflowInstanceId: string,
    @Body() reqBody: UpdateWorkflowInstanceDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowInstanceResponseDto> {
    const isFarmOpen = await this.farmService.validateIsFarmTypeOpen(
      polyhouseId,
    );
    const workflowInstanceEntity =
      await this.instanceService.updateWorkflowInstance(
        workflowInstanceId,
        WorkflowInstanceMapper.toUpdateWorkflowInstance(
          reqBody,
          currentUser.idUser,
        ),
        isFarmOpen,
        currentUser,
      );
    if (workflowInstanceEntity?.inventoryId) {
      const inv = await this.inventoryService.getInventoryWithProduct(
        workflowInstanceEntity.inventoryId,
      );
      return {
        ...WorkflowInstanceMapper.toWorkflowInstanceResponse(
          workflowInstanceEntity,
        ),
        inventory: inv,
      };
    }
    return WorkflowInstanceMapper.toWorkflowInstanceResponse(
      workflowInstanceEntity,
    );
  }

  @Put(':polyhouseId/instances/:workflowInstanceId/start')
  @HttpCode(HttpStatus.OK)
  async startWorkflowInstance(
    @Param('polyhouseId') polyhouseId: string,
    @Param('workflowInstanceId') workflowInstanceId: string,
    @Body() reqBody: StartWorkflowInstanceDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowInstanceResponseDto> {
    const isFarmOpen = await this.farmService.validateIsFarmTypeOpen(
      polyhouseId,
    );

    const workflowInstanceEntity =
      await this.instanceService.startWorkflowInstance(
        currentUser.idUser,
        workflowInstanceId,
        WorkflowInstanceMapper.startInstanceToStartEntity(reqBody),
        isFarmOpen,
      );

    await this.inventoryService.updateInventoryQuantity(
      reqBody.inventoryId,
      reqBody.qty,
      currentUser.idUser,
    );

    if (workflowInstanceEntity?.inventoryId) {
      const inv = await this.inventoryService.getInventoryWithProduct(
        workflowInstanceEntity.inventoryId,
      );
      return {
        ...WorkflowInstanceMapper.toWorkflowInstanceResponse(
          workflowInstanceEntity,
        ),
        inventory: inv,
      };
    }
    return WorkflowInstanceMapper.toWorkflowInstanceResponse(
      workflowInstanceEntity,
    );
  }

  @Put(
    ':polyhouseId/instances/:workflowInstanceId/move/:workflowInstanceIdStepId',
  )
  @HttpCode(HttpStatus.OK)
  async moveWorkflowInstanceSteps(
    @Param('polyhouseId') polyhouseId: string,
    @Param('workflowInstanceId') workflowInstanceId: string,
    @Param('workflowInstanceIdStepId') workflowInstanceIdStepId: string,
    @Body() reqBody: MoveWorkflowInstanceStepsDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowInstanceResponseDto> {
    const isFarmOpen = await this.farmService.validateIsFarmTypeOpen(
      polyhouseId,
    );

    const workflowInstanceEntity =
      await this.instanceService.moveWorkflowInstanceSteps(
        currentUser.idUser,
        workflowInstanceId,
        workflowInstanceIdStepId,
        reqBody,
        isFarmOpen,
      );
    if (workflowInstanceEntity?.inventoryId) {
      const inv = await this.inventoryService.getInventoryWithProduct(
        workflowInstanceEntity.inventoryId,
      );
      return {
        ...WorkflowInstanceMapper.toWorkflowInstanceResponse(
          workflowInstanceEntity,
        ),
        inventory: inv,
      };
    }
    return WorkflowInstanceMapper.toWorkflowInstanceResponse(
      workflowInstanceEntity,
    );
  }

  @Patch(':polyhouseId/instances/:workflowInstanceId/:status/')
  @HttpCode(HttpStatus.OK)
  async updateWorkflowInstanceStatus(
    @Param('polyhouseId') polyhouseId: string,
    @Param('workflowInstanceId') workflowInstanceId: string,
    @Param('status') status: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowInstanceResponseDto> {
    const isFarmOpen = await this.farmService.validateIsFarmTypeOpen(
      polyhouseId,
    );
    const workflowInstanceEntity =
      await this.instanceService.updateWorkflowInstance(
        workflowInstanceId,
        WorkflowInstanceMapper.toUpdateWorkflowInstanceStatus(
          status,
          currentUser.idUser,
        ),
        isFarmOpen,
        currentUser,
      );
    if (workflowInstanceEntity?.inventoryId) {
      const inv = await this.inventoryService.getInventoryWithProduct(
        workflowInstanceEntity.inventoryId,
      );
      return {
        ...WorkflowInstanceMapper.toWorkflowInstanceResponse(
          workflowInstanceEntity,
        ),
        inventory: inv,
      };
    }
    return WorkflowInstanceMapper.toWorkflowInstanceResponse(
      workflowInstanceEntity,
    );
  }

  @Post(
    ':polyhouseId/instances/:workflowInstanceId/batches/:workflowInstanceIdStepId',
  )
  @HttpCode(HttpStatus.OK)
  async createWorkflowInstanceBatch(
    @Body() reqBody: CreateWorkflowInstancesBatchDto,
    @Param('polyhouseId') polyhouseId: string,
    @Param('workflowInstanceId') workflowInstanceId: string,
    @Param('workflowInstanceIdStepId') workflowInstanceIdStepId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowInstanceResponseDto> {
    const isFarmOpen = await this.farmService.validateIsFarmTypeOpen(
      polyhouseId,
    );
    const workflowInstanceEntity =
      await this.instanceService.createWorkflowInstanceBatch(
        currentUser.idUser,
        workflowInstanceId,
        workflowInstanceIdStepId,
        WorkflowInstanceMapper.toCreateWorkflowInstanceBatch(
          reqBody,
          currentUser.idUser,
        ),
        isFarmOpen,
      );

    if (workflowInstanceEntity?.inventoryId) {
      const inv = await this.inventoryService.getInventoryWithProduct(
        workflowInstanceEntity.inventoryId,
      );
      return {
        ...WorkflowInstanceMapper.toWorkflowInstanceResponse(
          workflowInstanceEntity,
        ),
        inventory: inv,
      };
    }

    return WorkflowInstanceMapper.toWorkflowInstanceResponse(
      workflowInstanceEntity,
    );
  }

  @Delete('instances/:workflowInstanceId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteWorkflowInstances(
    @Param() workflowInstanceId: string,
  ): Promise<void> {
    await this.instanceService.deleteWorkflowInstance(workflowInstanceId);
  }

  @Get('instances/batch/count/:id')
  @HttpCode(HttpStatus.OK)
  async getBatchCount(
    @Param('id') id: string,
  ): Promise<{ batchCount: number }> {
    return this.instanceService.getBatchCount(id);
  }

  @Post(
    ':polyhouseId/instances/:workflowInstanceId/steps/:workflowInstanceStepId/physiology',
  )
  @HttpCode(HttpStatus.CREATED)
  async addPlantPhysiology(
    @Param('polyhouseId') polyhouseId: string,
    @Param('workflowInstanceId') workflowInstanceId: string,
    @Param('workflowInstanceStepId') workflowInstanceStepId: string,
    @Body() plantPhysiology: PlantPhysiologyDTO,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowInstanceResponseDto> {
    const isFarmOpen = await this.farmService.validateIsFarmTypeOpen(
      polyhouseId,
    );
    // TODO: Implement service method
    const updatedInstance = await this.instanceService.addPlantPhysiology(
      workflowInstanceId,
      workflowInstanceStepId,
      plantPhysiology,
      currentUser.idUser,
      isFarmOpen,
      currentUser,
    );

    if (updatedInstance?.inventoryId) {
      const inv = await this.inventoryService.getInventoryWithProduct(
        updatedInstance.inventoryId,
      );
      return {
        ...WorkflowInstanceMapper.toWorkflowInstanceResponse(updatedInstance),
        inventory: inv,
      };
    }

    return WorkflowInstanceMapper.toWorkflowInstanceResponse(updatedInstance);
  }

  @Patch(
    ':polyhouseId/instances/:workflowInstanceId/steps/:workflowInstanceStepId/physiology/:physiologyId',
  )
  @HttpCode(HttpStatus.OK)
  async updatePlantPhysiology(
    @Param('polyhouseId') polyhouseId: string,
    @Param('workflowInstanceId') workflowInstanceId: string,
    @Param('workflowInstanceStepId') workflowInstanceStepId: string,
    @Param('physiologyId') physiologyId: string,
    @Body() plantPhysiology: UpdatePlantPhysiologyDTO,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<WorkflowInstanceResponseDto> {
    const isFarmOpen = await this.farmService.validateIsFarmTypeOpen(
      polyhouseId,
    );
    const updatedInstance = await this.instanceService.updatePlantPhysiology(
      workflowInstanceId,
      workflowInstanceStepId,
      physiologyId,
      plantPhysiology,
      currentUser.idUser,
      isFarmOpen,
    );

    if (updatedInstance?.inventoryId) {
      const inv = await this.inventoryService.getInventoryWithProduct(
        updatedInstance.inventoryId,
      );
      return {
        ...WorkflowInstanceMapper.toWorkflowInstanceResponse(updatedInstance),
        inventory: inv,
      };
    }

    return WorkflowInstanceMapper.toWorkflowInstanceResponse(updatedInstance);
  }

  @Delete(
    ':polyhouseId/instances/:workflowInstanceId/steps/:workflowInstanceStepId/physiology/:physiologyId',
  )
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePlantPhysiology(
    @Param('polyhouseId') polyhouseId: string,
    @Param('workflowInstanceId') workflowInstanceId: string,
    @Param('workflowInstanceStepId') workflowInstanceStepId: string,
    @Param('physiologyId') physiologyId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<void> {
    const isFarmOpen = await this.farmService.validateIsFarmTypeOpen(
      polyhouseId,
    );
    await this.instanceService.deletePlantPhysiology(
      workflowInstanceId,
      workflowInstanceStepId,
      physiologyId,
      currentUser.idUser,
      isFarmOpen,
    );
  }
}
