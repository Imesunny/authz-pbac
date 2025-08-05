import { generateUniqueId } from '@shared/utils/utils';
import {
  CreateWorkflowInstanceDto,
  CreateWorkflowInstancesBatchDto,
  StartWorkflowInstanceDto,
  UpdateWorkflowInstanceDto,
} from '@workflow/dto/instance.dto';
import {
  InstanceEntity,
  CreateInstanceEntity,
  CreateBatchEntity,
  StartInstanceEntity,
} from '@workflow/entity/instance.entity';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { SetPrecision } from '@shared/utils/number.utils';

export class WorkflowInstanceMapper {
  static toCreateInstance(
    workflow: CreateWorkflowInstanceDto,
    user: ReqUser,
  ): CreateInstanceEntity {
    return {
      ...workflow,
      usedInventories: [],
      workflowInstanceId: generateUniqueId('wf'),
      organisationId: user.organisationId,
      createdBy: user.idUser,
      createdDate: new Date(),
      updatedBy: user.idUser,
      updatedDate: new Date(),
    };
  }

  static toWorkflowInstanceResponse(workflow: InstanceEntity) {
    return {
      ...workflow,
      ...inventoryUsagesAnalysis(workflow),
    };
  }

  static toUpdateWorkflowInstance(
    workflow: UpdateWorkflowInstanceDto,
    customerId: string,
  ) {
    return {
      ...workflow,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toUpdateWorkflowInstanceStatus(status: string, customerId: string) {
    if (status == 'COMPLETED') {
      return {
        status,
        isCompleted: true,
        completedBy: customerId,
        completedOn: new Date(),
        updatedBy: customerId,
        updatedDate: new Date(),
      };
    }
    return {
      status,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toCreateWorkflowInstanceBatch(
    batch: CreateWorkflowInstancesBatchDto,
    customerId: string,
  ): CreateBatchEntity {
    return {
      ...batch,

      createdBy: customerId,
      createdDate: new Date(),
    };
  }

  static startInstanceToStartEntity(
    startWorkFlowInstanceDto: StartWorkflowInstanceDto,
  ): StartInstanceEntity {
    return {
      inventoryId: startWorkFlowInstanceDto.inventoryId,
      unit: startWorkFlowInstanceDto.unit,
      qty: startWorkFlowInstanceDto.qty,
      batchPrefix: startWorkFlowInstanceDto.batchPrefix,
      startDate: startWorkFlowInstanceDto.startDate,
      nurseries: startWorkFlowInstanceDto.nurseries,
      zones: startWorkFlowInstanceDto.zones,
      usedInventory: startWorkFlowInstanceDto.usedInventory,
    };
  }
}

function inventoryUsagesAnalysis(instance: InstanceEntity) {
  let expectedInventory = 0,
    expectedInventoryPrice = 0,
    usedInventory = 0,
    usedInventoryPrice = 0;

  if (instance.usedInventories && instance.usedInventories.length > 0) {
    for (const inventory of instance.usedInventories) {
      expectedInventory += inventory.qty;
      expectedInventoryPrice += inventory.price;
    }

    const germinationStage = instance.workflowInstanceSteps?.[0];
    usedInventory = germinationStage?.outboundQty || usedInventory;

    const eachInventoryPrice = expectedInventoryPrice / expectedInventory || 0;
    usedInventoryPrice = eachInventoryPrice * usedInventory;
  }

  return {
    expectedInventory: SetPrecision(expectedInventory),
    expectedInventoryPrice: SetPrecision(expectedInventoryPrice),
    usedInventory: SetPrecision(usedInventory ? usedInventory : 0),
    usedInventoryPrice: SetPrecision(usedInventoryPrice),
    unUsedInventory: SetPrecision(expectedInventory - usedInventory),
    unUsedInventoryPrice: SetPrecision(
      expectedInventoryPrice - usedInventoryPrice,
    ),
  };
}
