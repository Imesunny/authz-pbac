import { TimelineType } from '@analytics/dto/analytics.dto';
import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BadRequestHTTPException } from '@shared/error/error';
import {
  Nursery,
  PlantPhysiologyDTO,
  UpdatePlantPhysiologyDTO,
  WorkflowInstanceStep,
  Zone,
} from '@workflow/dto/instance.dto';
import {
  CreateBatchEntity,
  CreateInstanceEntity,
  ExtendedInstanceDto,
  InstanceEntity,
  InstanceStageMoveType,
  InstanceStatus,
  MoveInstanceStepEntity,
  StartInstanceEntity,
  UpdateInstanceEntity,
  UsedInventory,
} from '@workflow/entity/instance.entity';
import { InstanceRepo } from '@workflow/repo/instance.repo';
import * as moment from 'moment';
import { FarmEntity } from '@farm/entity/farm.entity';
import { FarmService } from '@farm/farm.service';
import { WorkFlowInstanceStatus } from '@workflow/constants/workflow-templates';
import {
  getPercentageTargetDate,
  isDatePercentageCompleted,
  isEmptyObject,
  isWithinHoursUTC,
} from './utils';
import { randomUUID } from 'crypto';
import {
  createFieldError,
  FieldLevelException,
} from '@shared/exceptions/field-level.exception';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { StepType } from '@workflow/dto/stage.dto';
import { StageService } from '@workflow/stage/stage.service';

@Injectable()
export class InstanceService {
  constructor(
    private workflowInstanceRepo: InstanceRepo,
    private farmService: FarmService,
    @Inject(forwardRef(() => StageService))
    private stageService: StageService,
  ) {}

  private isGerminationOrNurseryStage = (stageName: string | undefined) => {
    return stageName ? ['Germination', 'Nursery'].includes(stageName) : false;
  };

  private validateStagesInWorkflow = (
    workflowInstanceSteps: WorkflowInstanceStep[],
    isFarmOpen: boolean,
  ) => {
    for (const instanceStep of workflowInstanceSteps) {
      const stageName = instanceStep?.name
        ? instanceStep.name.toLowerCase()
        : '';
      const hasZones = instanceStep.zones && instanceStep.zones.length > 0;
      const hasNurseries =
        instanceStep.nurseries && instanceStep.nurseries.length > 0;

      if (!isFarmOpen) {
        if (this.isGerminationOrNurseryStage(instanceStep.name) && hasZones) {
          throw BadRequestHTTPException(
            `You can't add ${stageName} stage in zone.`,
          );
        } else if (
          !this.isGerminationOrNurseryStage(instanceStep.name) &&
          hasNurseries
        ) {
          throw BadRequestHTTPException(
            `You can't add ${stageName} stage in nursery.`,
          );
        }
      } else {
        if (hasZones) {
          throw BadRequestHTTPException(
            `You can't add ${stageName} stage in zone.`,
          );
        }
      }
    }
  };

  private updateEntities<T extends { id: string; qty?: number }>(
    entities: T[] | undefined,
    entityId: string | undefined,
    qty: number,
    key: keyof T,
  ): T[] {
    const updatedEntities: T[] = [];

    if (entityId) {
      entities?.forEach((entity) => {
        if (entity[key] === entityId) {
          updatedEntities.push({
            ...entity,
            qty,
          });
        } else {
          updatedEntities.push(entity);
        }
      });
    }

    return updatedEntities;
  }

  private validateInstanceStage = (
    instance: WorkflowInstanceStep,
    startInstance: StartInstanceEntity,
    isFarmOpen: boolean,
  ) => {
    const stageName = instance.name;

    if (isFarmOpen) {
      if (!startInstance?.zones || startInstance.zones.length === 0) {
        throw BadRequestHTTPException('Zone is missing. Please select a zone.');
      }

      // Check if nurseries are provided for open farm (not allowed)
      if (startInstance?.nurseries && startInstance.nurseries.length > 0) {
        throw BadRequestHTTPException(
          'Nurseries are not allowed for open farm operations. Please use zones only.',
        );
      }

      // Validate zone quantities and IDs for open farms
      const zoneIds: string[] = [];
      let totalZoneQty: number = 0;

      startInstance.zones?.forEach((zone) => {
        zoneIds.push(zone.zoneId);
        totalZoneQty = (zone?.qty ? zone.qty : 0) + totalZoneQty;
      });

      instance.zones?.forEach((zone) => {
        if (!zoneIds?.includes(zone.zoneId)) {
          throw BadRequestHTTPException('Please select a valid zone.');
        }
      });

      if (totalZoneQty > startInstance.qty) {
        throw BadRequestHTTPException(
          `Zones total quantity should not be greater than ${startInstance.qty}`,
        );
      } else if (totalZoneQty !== startInstance.qty) {
        throw BadRequestHTTPException(
          'Please assign remaining quantity to zones',
        );
      }
    } else {
      // For closed farms, use the original validation logic based on stage type

      // Check if required nurseries or zones are missing based on stage type
      if (
        this.isGerminationOrNurseryStage(stageName) &&
        (!startInstance?.nurseries || startInstance.nurseries.length === 0)
      ) {
        throw BadRequestHTTPException(
          'Nursery is missing. Please select a nursery.',
        );
      } else if (
        !this.isGerminationOrNurseryStage(stageName) &&
        (!startInstance?.zones || startInstance.zones.length === 0)
      ) {
        throw BadRequestHTTPException('Zone is missing. Please select a zone.');
      }

      if (this.isGerminationOrNurseryStage(stageName)) {
        // Validate nursery for germination/nursery stages in closed farms
        const nurseryIds: string[] = [];
        let totalNurseryQty: number = 0;

        startInstance.nurseries?.forEach((nursery) => {
          nurseryIds.push(nursery.nurseryId);
          totalNurseryQty = (nursery?.qty ? nursery.qty : 0) + totalNurseryQty;
        });

        instance.nurseries?.forEach((nursery) => {
          if (!nurseryIds?.includes(nursery.nurseryId)) {
            throw BadRequestHTTPException('Please select a valid nursery.');
          }
        });

        if (totalNurseryQty > startInstance.qty) {
          throw BadRequestHTTPException(
            `Nurseries total quantity should not be greater than ${startInstance.qty}`,
          );
        } else if (totalNurseryQty !== startInstance.qty) {
          throw BadRequestHTTPException(
            'Please assign remaining quantity to nurseries',
          );
        }
      } else {
        // Validate zones for non-germination/nursery stages in closed farms
        const zoneIds: string[] = [];
        let totalZoneQty: number = 0;

        startInstance.zones?.forEach((zone) => {
          zoneIds.push(zone.zoneId);
          totalZoneQty = (zone?.qty ? zone.qty : 0) + totalZoneQty;
        });

        instance.zones?.forEach((zone) => {
          if (!zoneIds?.includes(zone.zoneId)) {
            throw BadRequestHTTPException('Please select a valid zone.');
          }
        });

        if (totalZoneQty > startInstance.qty) {
          throw BadRequestHTTPException(
            `Zones total quantity should not be greater than ${startInstance.qty}`,
          );
        } else if (totalZoneQty !== startInstance.qty) {
          throw BadRequestHTTPException(
            'Please assign remaining quantity to zones',
          );
        }
      }
    }
  };

  async addWorkflowInstance(
    workflow: CreateInstanceEntity,
    currentUser: ReqUser,
    isFarmOpen: boolean,
  ): Promise<InstanceEntity> {
    const stepsForValidation = await Promise.all(
      workflow.workflowInstanceSteps.map(async (step) => {
        if (step.name) {
          return step; // Already has name
        }

        if (step.stepId) {
          try {
            const stageDetails = await this.stageService.getStageById(
              step.stepId,
            );
            return {
              ...step,
              name: stageDetails.name,
            };
          } catch (error) {
            return step;
          }
        }

        return step;
      }),
    );

    this.validateStagesInWorkflow(stepsForValidation, isFarmOpen);

    const polyhouseId = workflow.polyhouseId;
    let isPolyHouseIdValid = false;
    const farmId = workflow.farmId;

    const farm: FarmEntity = await this.farmService.getFarm(farmId);
    if (!farm) {
      throw new NotFoundException(`farm not found with id: ${farmId}`);
    }

    if (farm.polyhouses && farm.polyhouses.length > 0) {
      for (const polyhouse of farm.polyhouses) {
        if (polyhouse.polyhouseId === polyhouseId) {
          isPolyHouseIdValid = true;
          break;
        }
      }
    }

    if (!isPolyHouseIdValid) {
      throw new NotFoundException(`polyhouse id not found: ${polyhouseId}`);
    }

    // Step 1: Process each workflow instance step (same logic as addWorkflow)
    const processedSteps = [];
    let lastParentId = '';
    for (const stepInput of workflow.workflowInstanceSteps) {
      if (stepInput.stepId) {
        // Use existing step by ID - only store stepId and workflow-specific data

        processedSteps.push({
          stepId: stepInput.stepId,
          sequence: stepInput.sequence,
          duration: stepInput.duration,
          parentId: lastParentId,
          // Remove name, description, type - these come from StageEntity
          startDate: stepInput.startDate,
          endDate: stepInput.endDate,
          actualStartDate: stepInput.actualStartDate,
          actualEndDate: stepInput.actualEndDate,
          qty: stepInput.qty,
          type: stepInput.type || StepType.GERMINATION,
          inboundQty: stepInput.inboundQty,
          outboundQty: stepInput.outboundQty,
          mortalityQty: stepInput.mortalityQty,
          nurseries: stepInput.nurseries,
          zones: stepInput.zones,
          workflowInstanceStepLogs: stepInput.workflowInstanceStepLogs,
        });

        lastParentId = stepInput.stepId;
      } else {
        // Create new custom step if stepId not provided
        const createStepDto = {
          name: stepInput.name || '',
          description: stepInput.description,
          type: stepInput.type || StepType.GERMINATION,
          organisationId: currentUser.organisationId,
          isDefault: false,
          createdBy: currentUser.idUser,
          updatedBy: currentUser.idUser,
        };

        const newStep = await this.stageService.createStage(createStepDto);

        processedSteps.push({
          stepId: newStep.id, // Use newly created step ID
          sequence: stepInput.sequence,
          duration: stepInput.duration,
          parentId: lastParentId,
          // Remove name, description, type - these come from StageEntity
          startDate: stepInput.startDate,
          endDate: stepInput.endDate,
          actualStartDate: stepInput.actualStartDate,
          actualEndDate: stepInput.actualEndDate,
          qty: stepInput.qty,
          inboundQty: stepInput.inboundQty,
          outboundQty: stepInput.outboundQty,
          mortalityQty: stepInput.mortalityQty,
          nurseries: stepInput.nurseries,
          zones: stepInput.zones,
          workflowInstanceStepLogs: stepInput.workflowInstanceStepLogs,
        });
        lastParentId = newStep.id;
      }
    }

    // Step 2: Create workflow instance with processed steps
    const workflowInstanceData = {
      ...workflow,
      workflowInstanceSteps: processedSteps,
    };

    const createdInstance = await this.workflowInstanceRepo.addWorkflowInstance(
      workflowInstanceData,
    );

    // Step 3: Populate step details before returning (similar to workflow)
    const populatedSteps = await this.populateInstanceSteps(
      createdInstance.workflowInstanceSteps,
    );

    return {
      ...createdInstance,
      workflowInstanceSteps: populatedSteps,
    };
  }

  async getAllWorkflowInstance(polyhouseId: string): Promise<InstanceEntity[]> {
    const instances = await this.workflowInstanceRepo.getAllworkflowInstance(
      polyhouseId,
    );

    // Populate step details for each instance
    const populatedInstances = await Promise.all(
      instances.map(async (instance) => {
        const populatedSteps = await this.populateInstanceSteps(
          instance.workflowInstanceSteps,
        );
        return { ...instance, workflowInstanceSteps: populatedSteps };
      }),
    );

    return populatedInstances;
  }

  async getAllFarmWorkflowInstance(farmId: string): Promise<InstanceEntity[]> {
    return this.workflowInstanceRepo.getAllFarmWorkflowInstance(farmId);
  }

  async getAllWorkflowInstanceByFarmId(
    farmId: string,
  ): Promise<ExtendedInstanceDto[]> {
    return this.workflowInstanceRepo.getAllWorkflowInstanceByFarmId(farmId);
  }

  async getAllWorkflowInstanceByOrganisationId(
    organisationId: string,
  ): Promise<ExtendedInstanceDto[]> {
    return this.workflowInstanceRepo.getAllWorkflowInstanceByOrganisationId(
      organisationId,
    );
  }

  async getOneWorkflowInstance(
    workflowInstanceId: string,
  ): Promise<InstanceEntity> {
    const instance = await this.workflowInstanceRepo.getOneworkflowInstance(
      workflowInstanceId,
    );

    // Populate step details
    const populatedSteps = await this.populateInstanceSteps(
      instance.workflowInstanceSteps,
    );

    return {
      ...instance,
      workflowInstanceSteps: populatedSteps,
    };
  }

  async getWorkflowInstances(farmId: string): Promise<{
    instances: InstanceEntity[];
    timeline: TimelineType;
  }> {
    return this.workflowInstanceRepo.getWorkflowInstances(farmId);
  }

  async getOneWorkflowInstanceWithTransaction(
    workflowInstanceId: string,
  ): Promise<InstanceEntity> {
    return this.workflowInstanceRepo.getOneworkflowInstanceWithTransaction(
      workflowInstanceId,
    );
  }

  async updateWorkflowInstance(
    workflowInstanceId: string,
    workflow: UpdateInstanceEntity,
    isFarmOpen: boolean,
    currentUser?: ReqUser, // Add optional currentUser for step creation
  ): Promise<InstanceEntity> {
    if (workflow.workflowInstanceSteps) {
      const stepsForValidation = await Promise.all(
        workflow.workflowInstanceSteps.map(async (step) => {
          if (step.name) {
            return step;
          }

          if (step.stepId) {
            try {
              const stageDetails = await this.stageService.getStageById(
                step.stepId,
              );
              return {
                ...step,
                name: stageDetails.name,
              };
            } catch (error) {
              return step;
            }
          }

          return step;
        }),
      );

      this.validateStagesInWorkflow(stepsForValidation, isFarmOpen);

      // Process steps if currentUser is provided and we need to create new steps
      if (currentUser) {
        const processedSteps = [];

        for (const stepInput of workflow.workflowInstanceSteps) {
          if (stepInput.stepId) {
            processedSteps.push(stepInput);
          } else {
            const createStepDto = {
              name: stepInput.name || '',
              description: stepInput.description,
              type: stepInput.type || StepType.GERMINATION,
              organisationId: currentUser.organisationId,
              isDefault: false,
              createdBy: currentUser.idUser,
              updatedBy: currentUser.idUser,
            };

            const newStep = await this.stageService.createStage(createStepDto);

            processedSteps.push({
              ...stepInput,
              stepId: newStep.id,
            });
          }
        }

        workflow.workflowInstanceSteps = processedSteps;
      }
    }

    const updatedInstance =
      await this.workflowInstanceRepo.updateWorkflowInstance(
        workflowInstanceId,
        workflow,
      );

    // Populate step details before returning
    const populatedSteps = await this.populateInstanceSteps(
      updatedInstance.workflowInstanceSteps,
    );

    return {
      ...updatedInstance,
      workflowInstanceSteps: populatedSteps,
    };
  }

  async startWorkflowInstance(
    customerId: string,
    workflowInstanceId: string,
    startInstance: StartInstanceEntity,
    isFarmOpen: boolean,
  ): Promise<InstanceEntity> {
    const workflowInstance =
      await this.workflowInstanceRepo.getOneworkflowInstance(
        workflowInstanceId,
      );

    if (
      workflowInstance &&
      [
        WorkFlowInstanceStatus.Running as string,
        WorkFlowInstanceStatus.Completed as string,
      ].includes(workflowInstance.status)
    ) {
      throw BadRequestHTTPException(
        'workflow is already either running or completed',
      );
    }

    // Populate step details after getting the workflow instance
    const populatedSteps = await this.populateInstanceSteps(
      workflowInstance.workflowInstanceSteps,
    );

    // Update workflow instance with populated steps
    const populatedWorkflowInstance = {
      ...workflowInstance,
      workflowInstanceSteps: populatedSteps,
    };

    const usedInventories: UsedInventory[] = [
      {
        qty: startInstance.usedInventory.qty,
        price: startInstance.usedInventory.price,
      },
    ];

    const wokrflowUpdateObject: UpdateInstanceEntity = {
      inventoryId: startInstance.inventoryId,
      qty: startInstance.qty,
      batchPrefix: startInstance.batchPrefix,
      status: InstanceStatus.RUNNING,
      startedOn: startInstance.startDate,
      startedBy: customerId,
      updatedDate: new Date(),
      updatedBy: customerId,
      workflowInstanceSteps: populatedWorkflowInstance.workflowInstanceSteps, // Use populated steps
      unit: startInstance.unit,
      usedInventories: usedInventories,
    };

    if (wokrflowUpdateObject.workflowInstanceSteps) {
      const instance = wokrflowUpdateObject.workflowInstanceSteps[0];

      wokrflowUpdateObject.recentMovedStage = instance.name; // Now guaranteed to have correct name

      this.validateInstanceStage(instance, startInstance, isFarmOpen);

      const updatedInstanceSteps: WorkflowInstanceStep[] | null =
        this.createVisualTree(
          wokrflowUpdateObject.workflowInstanceSteps,
          undefined,
          [],
          startInstance.qty,
          undefined,
          startInstance.startDate,
          isFarmOpen,
          startInstance.nurseries,
          startInstance.zones,
        );

      if (updatedInstanceSteps) {
        wokrflowUpdateObject.workflowInstanceSteps = updatedInstanceSteps;
      }

      return this.updateWorkflowInstance(
        workflowInstanceId,
        wokrflowUpdateObject,
        isFarmOpen,
      );
    }

    return populatedWorkflowInstance; // Return populated instance instead of original
  }

  async createWorkflowInstanceBatch(
    customerId: string,
    workflowInstanceId: string,
    workflowInstanceIdStepId: string,
    batch: CreateBatchEntity,
    isFarmOpen: boolean,
  ): Promise<InstanceEntity> {
    const workflowInstance = await this.getOneWorkflowInstance(
      workflowInstanceId,
    );
    if (workflowInstance && workflowInstance.status == 'RUNNING') {
      batch.batchNo =
        workflowInstance.batchPrefix + '-' + moment().format('YYYYMMDDHHmmss');
      const currentStep: WorkflowInstanceStep | undefined =
        this.findCurrentStep(
          workflowInstance.workflowInstanceSteps,
          workflowInstanceIdStepId,
        );
      if (currentStep && currentStep != undefined) {
        if (
          !isDatePercentageCompleted(
            moment(currentStep.actualStartDate).format('YYYY-MM-DD'),
            currentStep.duration,
            moment(batch.harvestDate).format('YYYY-MM-DD'),
            70,
          )
        ) {
          throw BadRequestHTTPException(
            `at least 70% of the duration must be completed for harvesting the crop. Can you proceed by this date: ${moment(
              getPercentageTargetDate(
                currentStep.actualStartDate as Date,
                currentStep.duration,
                70,
              ),
            ).format('DD-MM-YYYY')}`,
          );
        } else if (
          this.isGerminationOrNurseryStage(currentStep.name) &&
          !batch.nurseryId
        ) {
          throw BadRequestHTTPException('Please select a nursery.');
        } else if (
          !this.isGerminationOrNurseryStage(currentStep.name) &&
          !batch.zoneId
        ) {
          throw BadRequestHTTPException('Please select a zone.');
        }

        let currentNurseryQty = 0;
        let currentZoneQty = 0;

        if (batch.nurseryId) {
          const currentNursery = currentStep.nurseries?.find(
            (nursery) => nursery.nurseryId === batch.nurseryId,
          );

          currentNurseryQty = currentNursery?.qty ?? 0;
        }

        if (batch.zoneId) {
          const currentZone = currentStep.zones?.find(
            (zone) => zone.zoneId === batch.zoneId,
          );

          currentZoneQty = currentZone?.qty ?? 0;
        }

        const updatedNurseries = this.updateEntities<any>(
          currentStep.nurseries,
          batch.nurseryId,
          currentNurseryQty - batch.outboundQty,
          'nurseryId',
        );

        const updatedZones = this.updateEntities<any>(
          currentStep.zones,
          batch.zoneId,
          currentZoneQty - batch.outboundQty,
          'zoneId',
        );

        currentStep.nurseries = updatedNurseries;
        currentStep.zones = updatedZones;

        if (currentStep.qty >= batch.mortalityQty + batch.outboundQty) {
          if (!currentStep.workflowInstanceStepLogs) {
            currentStep.workflowInstanceStepLogs = [];
          }
          if (batch.mortalityQty && batch.mortalityQty > 0) {
            if (currentStep.mortalityQty) {
              currentStep.mortalityQty =
                currentStep.mortalityQty + batch.mortalityQty;
            } else {
              currentStep.mortalityQty = batch.mortalityQty;
              currentStep.qty = currentStep.qty - batch.mortalityQty;
            }
            currentStep.workflowInstanceStepLogs.push({
              qty: batch.mortalityQty,
              movement: 0,
              date: batch?.harvestDate ? batch.harvestDate : new Date(),
              nurseryId: batch.nurseryId,
              zoneId: batch.zoneId,
              stageMoveType: InstanceStageMoveType.FORWARD,
              createdDate: new Date(),
            });
          }

          if (!currentStep.outboundQty) {
            currentStep.outboundQty = 0;
          }
          if (!currentStep.qty) {
            currentStep.qty = 0;
          }
          if (batch.outboundQty) {
            currentStep.qty = currentStep.qty - batch.outboundQty;
            currentStep.workflowInstanceStepLogs.push({
              qty: batch.outboundQty,
              movement: -1,
              date: batch?.harvestDate ? batch.harvestDate : new Date(),
              nurseryId: batch.nurseryId,
              zoneId: batch.zoneId,
              stageMoveType: InstanceStageMoveType.FORWARD,
              createdDate: new Date(),
            });
          }
          currentStep.outboundQty =
            currentStep.outboundQty +
            (batch.mortalityQty ? batch.mortalityQty : 0) +
            batch.outboundQty
              ? batch.outboundQty
              : 0;

          if (!workflowInstance.batches) {
            workflowInstance.batches = [];
          }

          const updatedBatch = batch;
          delete batch.nurseryId;
          delete batch.zoneId;

          workflowInstance.batches.push(updatedBatch);
          const wokrflowUpdateObject = {
            updatedDate: new Date(),
            updatedBy: customerId,
            recentMovedStage: currentStep.name,
            workflowInstanceSteps: workflowInstance.workflowInstanceSteps,
            batches: workflowInstance.batches,
          };
          return this.updateWorkflowInstance(
            workflowInstanceId,
            wokrflowUpdateObject,
            isFarmOpen,
          );
        } else {
          throw BadRequestHTTPException(
            "sum of mortality and crops can't be greater than current stage quantity ",
          );
        }
      } else {
        throw BadRequestHTTPException('currentStep is missing.');
      }
    } else {
      throw BadRequestHTTPException('lifecycle should be in the running stage');
    }
  }

  async moveWorkflowInstanceSteps(
    customerId: string,
    workflowInstanceId: string,
    workflowInstanceIdStepId: string,
    moveInstanceStep: MoveInstanceStepEntity,
    isFarmOpen: boolean,
  ): Promise<InstanceEntity> {
    const workflowInstance =
      await this.workflowInstanceRepo.getOneworkflowInstance(
        workflowInstanceId,
      );
    if (workflowInstance && workflowInstance.status == 'RUNNING') {
      const currentStep: WorkflowInstanceStep | undefined =
        this.findCurrentStep(
          workflowInstance.workflowInstanceSteps,
          workflowInstanceIdStepId,
        );
      if (currentStep && currentStep != undefined) {
        //put checks here also for the all use cases and handling for the same

        if (moveInstanceStep.stageMoveType === InstanceStageMoveType.BACKWARD) {
          const childStep = this.findChildStep(
            workflowInstance.workflowInstanceSteps,
            workflowInstanceIdStepId,
          );

          if (workflowInstance.recentMovedStage !== currentStep.name) {
            throw BadRequestHTTPException(
              'update stage is not available for this stage.',
            );
          }

          let totalCurrentMovedCount = 0;
          let totalCurrentRevertCount = 0;
          let totalCurrentMortalityMovedCount = 0;
          let totalCurrentMortalityRevertCount = 0;

          if (currentStep.workflowInstanceStepLogs) {
            currentStep.workflowInstanceStepLogs.forEach((step) => {
              if (step.movement === -1 && step.stageMoveType === 'FORWARD') {
                totalCurrentMovedCount += step.qty;
              } else if (step.movement === 0) {
                if (step.stageMoveType === 'FORWARD') {
                  totalCurrentMortalityMovedCount += step.qty;
                } else {
                  totalCurrentMortalityRevertCount += step.qty;
                }
              }
            });
          }

          if (childStep && childStep.workflowInstanceStepLogs) {
            childStep.workflowInstanceStepLogs.forEach((step) => {
              if (step.movement === -1 && step.stageMoveType === 'BACKWARD') {
                totalCurrentRevertCount += step.qty;
              }
            });
          }

          if (
            totalCurrentMovedCount <
            totalCurrentRevertCount + moveInstanceStep.outboundQty
          ) {
            throw BadRequestHTTPException(
              'the total moved quantity cannot exceed the allowable limit.',
            );
          }

          if (
            totalCurrentMortalityMovedCount <
            totalCurrentMortalityRevertCount + moveInstanceStep.mortalityQty
          ) {
            throw BadRequestHTTPException(
              'The total moved mortality quantity cannot exceed the allowable limit.',
            );
          }

          const recentMovedInboundQty: any = {
            nurseries: {},
            zones: {},
          };
          const recentMovedMortalityQty: any = {
            nurseries: {},
            zones: {},
          };

          currentStep.workflowInstanceStepLogs?.forEach((stepLog) => {
            if (
              isWithinHoursUTC(stepLog.createdDate as Date, 24) &&
              stepLog.stageMoveType === InstanceStageMoveType.FORWARD
            ) {
              if (stepLog.movement === -1) {
                if (stepLog.nurseryId) {
                  recentMovedInboundQty.nurseries[stepLog.nurseryId] =
                    recentMovedInboundQty.nurseries[stepLog.nurseryId]
                      ? recentMovedInboundQty.nurseries[stepLog.nurseryId] +
                        stepLog.qty
                      : stepLog.qty;
                } else if (stepLog.zoneId) {
                  recentMovedInboundQty.zones[stepLog.zoneId] =
                    recentMovedInboundQty.zones[stepLog.zoneId]
                      ? recentMovedInboundQty.zones[stepLog.zoneId] +
                        stepLog.qty
                      : stepLog.qty;
                }
              } else if (stepLog.movement === 0) {
                if (stepLog.nurseryId) {
                  recentMovedMortalityQty.nurseries[stepLog.nurseryId] =
                    recentMovedMortalityQty.nurseries[stepLog.nurseryId]
                      ? recentMovedMortalityQty.nurseries[stepLog.nurseryId] +
                        stepLog.qty
                      : stepLog.qty;
                } else if (stepLog.zoneId) {
                  recentMovedMortalityQty.zones[stepLog.zoneId] =
                    recentMovedMortalityQty.zones[stepLog.zoneId]
                      ? recentMovedMortalityQty.zones[stepLog.zoneId] +
                        stepLog.qty
                      : stepLog.qty;
                }
              }
            }
          });

          if (
            isEmptyObject(recentMovedInboundQty.nurseries) &&
            isEmptyObject(recentMovedInboundQty.zones) &&
            isEmptyObject(recentMovedMortalityQty.nurseries) &&
            isEmptyObject(recentMovedMortalityQty.zones)
          ) {
            throw BadRequestHTTPException(
              'you can only update data within 24 hours of being moved.',
            );
          }

          if (!isFarmOpen) {
            if (
              (moveInstanceStep.outboundQty &&
                this.isGerminationOrNurseryStage(currentStep.name) &&
                !recentMovedInboundQty.nurseries[
                  moveInstanceStep.destinationNurseryId as string
                ]) ||
              (moveInstanceStep.mortalityQty &&
                this.isGerminationOrNurseryStage(currentStep.name) &&
                !recentMovedMortalityQty.nurseries[
                  moveInstanceStep.destinationNurseryId as string
                ])
            ) {
              throw BadRequestHTTPException(
                'Invalid selection. Please choose a valid destination nursery from the available options.',
              );
            } else if (
              (moveInstanceStep.outboundQty &&
                !this.isGerminationOrNurseryStage(currentStep.name) &&
                !recentMovedInboundQty.zones[
                  moveInstanceStep.destinationZoneId as string
                ]) ||
              (moveInstanceStep.mortalityQty &&
                !this.isGerminationOrNurseryStage(currentStep.name) &&
                !recentMovedMortalityQty.zones[
                  moveInstanceStep.destinationZoneId as string
                ])
            ) {
              throw BadRequestHTTPException(
                'Invalid selection. Please choose a valid destination zone from the available options.',
              );
            }
          } else {
            if (
              (moveInstanceStep.outboundQty &&
                !recentMovedInboundQty.zones[
                  moveInstanceStep.destinationZoneId as string
                ]) ||
              (moveInstanceStep.mortalityQty &&
                !recentMovedMortalityQty.zones[
                  moveInstanceStep.destinationZoneId as string
                ])
            ) {
              throw BadRequestHTTPException(
                'Invalid selection. Please choose a valid destination zone from the available options.',
              );
            }
          }

          if (
            moveInstanceStep.destinationNurseryId &&
            moveInstanceStep.outboundQty >
              recentMovedInboundQty.nurseries[
                moveInstanceStep.destinationNurseryId
              ]
          ) {
            throw BadRequestHTTPException(
              `you can't backward ${moveInstanceStep.outboundQty} quantity.`,
            );
          } else if (
            moveInstanceStep.destinationZoneId &&
            moveInstanceStep.outboundQty >
              recentMovedInboundQty.zones[moveInstanceStep.destinationZoneId]
          ) {
            throw BadRequestHTTPException(
              `you can't backward ${moveInstanceStep.outboundQty} quantity.`,
            );
          } else if (
            moveInstanceStep.destinationNurseryId &&
            moveInstanceStep.mortalityQty >
              recentMovedMortalityQty.nurseries[
                moveInstanceStep.destinationNurseryId
              ]
          ) {
            throw BadRequestHTTPException(
              `you can't backward ${moveInstanceStep.mortalityQty} mortality quantity.`,
            );
          } else if (
            moveInstanceStep.destinationZoneId &&
            moveInstanceStep.mortalityQty >
              recentMovedMortalityQty.zones[moveInstanceStep.destinationZoneId]
          ) {
            throw BadRequestHTTPException(
              `you can't backward ${moveInstanceStep.mortalityQty} mortality quantity.`,
            );
          }

          const updatedInstanceSteps =
            workflowInstance.workflowInstanceSteps.map((step) => {
              if (step.name === currentStep.name) {
                if (moveInstanceStep.outboundQty) {
                  step.qty = step.qty + moveInstanceStep.outboundQty;
                  step.outboundQty =
                    step.outboundQty - moveInstanceStep.outboundQty;

                  step.workflowInstanceStepLogs?.push({
                    qty: moveInstanceStep.outboundQty,
                    movement: 1,
                    date: moveInstanceStep.moveDate,
                    nurseryId: moveInstanceStep.destinationNurseryId,
                    zoneId: moveInstanceStep.destinationZoneId,
                    stageMoveType: InstanceStageMoveType.BACKWARD,
                    createdDate: new Date(),
                  });
                }
                if (moveInstanceStep.mortalityQty) {
                  step.mortalityQty =
                    step.mortalityQty - moveInstanceStep.mortalityQty;
                  step.qty = step.qty + moveInstanceStep.mortalityQty;

                  step.workflowInstanceStepLogs?.push({
                    qty: moveInstanceStep.mortalityQty,
                    movement: 0,
                    date: moveInstanceStep.moveDate,
                    nurseryId: moveInstanceStep.destinationNurseryId,
                    zoneId: moveInstanceStep.destinationZoneId,
                    stageMoveType: InstanceStageMoveType.BACKWARD,
                    createdDate: new Date(),
                  });
                }

                if (moveInstanceStep.destinationNurseryId) {
                  step.nurseries = step.nurseries?.map((nursery) => {
                    if (
                      nursery.nurseryId ===
                      moveInstanceStep.destinationNurseryId
                    ) {
                      let totalNurseryQty = nursery.qty as number;

                      if (moveInstanceStep.outboundQty) {
                        totalNurseryQty =
                          totalNurseryQty + moveInstanceStep.outboundQty;
                      }
                      if (moveInstanceStep.mortalityQty) {
                        totalNurseryQty =
                          totalNurseryQty + moveInstanceStep.mortalityQty;
                      }

                      nursery.qty = totalNurseryQty;

                      return nursery;
                    }
                    return nursery;
                  });
                } else {
                  step.zones = step.zones?.map((zone) => {
                    if (zone.zoneId === moveInstanceStep.destinationZoneId) {
                      let totalZoneQty = zone.qty as number;

                      if (moveInstanceStep.outboundQty) {
                        totalZoneQty =
                          totalZoneQty + moveInstanceStep.outboundQty;
                      }
                      if (moveInstanceStep.mortalityQty) {
                        totalZoneQty =
                          totalZoneQty + moveInstanceStep.mortalityQty;
                      }

                      zone.qty = totalZoneQty;

                      return zone;
                    }
                    return zone;
                  });
                }

                return step;
              } else if (
                childStep &&
                step.name === childStep.name &&
                moveInstanceStep.outboundQty
              ) {
                step.qty = step.qty - moveInstanceStep.outboundQty;
                step.inboundQty =
                  step.inboundQty - moveInstanceStep.outboundQty;

                if (moveInstanceStep.sourceNurseryId) {
                  step.nurseries = step.nurseries?.map((nursery) => {
                    if (
                      nursery.nurseryId === moveInstanceStep.sourceNurseryId &&
                      moveInstanceStep.outboundQty
                    ) {
                      nursery.qty =
                        (nursery.qty as number) - moveInstanceStep.outboundQty;

                      return nursery;
                    }

                    return nursery;
                  });
                } else {
                  step.zones = step.zones?.map((zone) => {
                    if (
                      zone.zoneId === moveInstanceStep.sourceZoneId &&
                      moveInstanceStep.outboundQty
                    ) {
                      if (moveInstanceStep.outboundQty) {
                        zone.qty =
                          (zone.qty as number) - moveInstanceStep.outboundQty;
                      }

                      return zone;
                    }
                    return zone;
                  });
                }

                step.workflowInstanceStepLogs?.push({
                  qty: moveInstanceStep.outboundQty,
                  movement: -1,
                  date: moveInstanceStep.moveDate,
                  nurseryId: moveInstanceStep.sourceNurseryId,
                  zoneId: moveInstanceStep.sourceZoneId,
                  stageMoveType: InstanceStageMoveType.BACKWARD,
                  createdDate: new Date(),
                });

                return step;
              } else {
                return step;
              }
            });

          const wokrflowUpdateObject = {
            updatedDate: new Date(),
            updatedBy: customerId,
            workflowInstanceSteps: updatedInstanceSteps,
          };

          return this.updateWorkflowInstance(
            workflowInstanceId,
            wokrflowUpdateObject,
            isFarmOpen,
          );
        } else if (
          moveInstanceStep.stageMoveType === InstanceStageMoveType.FORWARD
        ) {
          if (
            !isDatePercentageCompleted(
              moment(currentStep.actualStartDate).format('YYYY-MM-DD'),
              currentStep.duration,
              moment(moveInstanceStep.moveDate).format('YYYY-MM-DD'),
              70,
            )
          ) {
            throw BadRequestHTTPException(
              `at least 70% of the duration must be completed for moving the crop. Can you proceed by this date: ${moment(
                getPercentageTargetDate(
                  currentStep.actualStartDate as Date,
                  currentStep.duration,
                  70,
                ),
              ).format('DD-MM-YYYY')}`,
            );
          }

          if (!isFarmOpen) {
            if (
              this.isGerminationOrNurseryStage(currentStep.name) &&
              !moveInstanceStep.sourceNurseryId
            ) {
              throw BadRequestHTTPException(
                'Please select a source of nursery.',
              );
            } else if (
              !this.isGerminationOrNurseryStage(currentStep.name) &&
              !moveInstanceStep.sourceZoneId
            ) {
              throw BadRequestHTTPException('Please select a source of zone.');
            }
          } else {
            if (!moveInstanceStep.sourceZoneId) {
              throw BadRequestHTTPException('Please select a source of zone.');
            }
          }

          let currentNurseryQty = 0;
          let currentZoneQty = 0;

          if (moveInstanceStep.sourceNurseryId) {
            const currentNursery = currentStep.nurseries?.find(
              (nursery) =>
                nursery.nurseryId === moveInstanceStep.sourceNurseryId,
            );

            currentNurseryQty = currentNursery?.qty ?? 0;
          }

          if (moveInstanceStep.sourceZoneId) {
            const currentZone = currentStep.zones?.find(
              (zone) => zone.zoneId === moveInstanceStep.sourceZoneId,
            );

            currentZoneQty = currentZone?.qty ?? 0;
          }

          const updatedNurseries = this.updateEntities<any>(
            currentStep.nurseries,
            moveInstanceStep.sourceNurseryId,
            currentNurseryQty -
              moveInstanceStep.outboundQty -
              moveInstanceStep.mortalityQty,
            'nurseryId',
          );

          const updatedZones = this.updateEntities<any>(
            currentStep.zones,
            moveInstanceStep.sourceZoneId,
            currentZoneQty -
              moveInstanceStep.outboundQty -
              moveInstanceStep.mortalityQty,
            'zoneId',
          );

          currentStep.nurseries = updatedNurseries;
          currentStep.zones = updatedZones;

          if (
            currentStep.qty &&
            currentStep.qty >=
              moveInstanceStep.outboundQty + moveInstanceStep.mortalityQty
          ) {
            currentStep.qty =
              currentStep.qty -
              (moveInstanceStep.outboundQty + moveInstanceStep.mortalityQty);
            if (!currentStep.outboundQty) {
              currentStep.outboundQty = 0;
            }
            currentStep.outboundQty =
              currentStep.outboundQty + moveInstanceStep.outboundQty;
            if (!currentStep.mortalityQty) {
              currentStep.mortalityQty = 0;
            }
            currentStep.mortalityQty =
              currentStep.mortalityQty + moveInstanceStep.mortalityQty;

            if (
              currentStep.mortalityQty + currentStep.outboundQty ==
              currentStep.inboundQty
            ) {
              currentStep.actualEndDate = moveInstanceStep.moveDate;
            }

            if (!currentStep.workflowInstanceStepLogs) {
              currentStep.workflowInstanceStepLogs = [];
            }
            if (moveInstanceStep.mortalityQty) {
              currentStep.workflowInstanceStepLogs.push({
                qty: moveInstanceStep.mortalityQty,
                movement: 0,
                date: moveInstanceStep.moveDate,
                nurseryId: moveInstanceStep.sourceNurseryId,
                zoneId: moveInstanceStep.sourceZoneId,
                stageMoveType: InstanceStageMoveType.FORWARD,
                createdDate: new Date(),
              });
            }

            if (moveInstanceStep.outboundQty > 0) {
              currentStep.workflowInstanceStepLogs.push({
                qty: moveInstanceStep.outboundQty,
                movement: -1,
                date: moveInstanceStep.moveDate,
                nurseryId: moveInstanceStep.sourceNurseryId,
                zoneId: moveInstanceStep.sourceZoneId,
                stageMoveType: InstanceStageMoveType.FORWARD,
                createdDate: new Date(),
              });
            }
            const childStep = this.findChildStep(
              workflowInstance.workflowInstanceSteps,
              workflowInstanceIdStepId,
            );
            if (childStep) {
              if (!isFarmOpen) {
                if (
                  this.isGerminationOrNurseryStage(childStep.name) &&
                  !moveInstanceStep.destinationNurseryId
                ) {
                  throw BadRequestHTTPException(
                    'Please select a destination of nursery.',
                  );
                } else if (
                  !this.isGerminationOrNurseryStage(childStep.name) &&
                  !moveInstanceStep.destinationZoneId
                ) {
                  throw BadRequestHTTPException(
                    'Please select a destination of zone.',
                  );
                }
              } else {
                if (!moveInstanceStep.destinationZoneId) {
                  throw BadRequestHTTPException(
                    'Please select a destination of zone.',
                  );
                }
              }

              let currentNurseryQty = 0;
              let currentZoneQty = 0;

              if (moveInstanceStep.destinationNurseryId) {
                const currentNursery = childStep.nurseries?.find(
                  (nursery) =>
                    nursery.nurseryId === moveInstanceStep.destinationNurseryId,
                );

                currentNurseryQty = currentNursery?.qty ?? 0;
              }

              if (moveInstanceStep.destinationZoneId) {
                const currentZone = childStep.zones?.find(
                  (zone) => zone.zoneId === moveInstanceStep.destinationZoneId,
                );

                currentZoneQty = currentZone?.qty ?? 0;
              }

              const updatedNurseries = this.updateEntities<any>(
                childStep.nurseries,
                moveInstanceStep.destinationNurseryId,
                currentNurseryQty + moveInstanceStep.outboundQty,
                'nurseryId',
              );

              const updatedZones = this.updateEntities<any>(
                childStep.zones,
                moveInstanceStep.destinationZoneId,
                currentZoneQty + moveInstanceStep.outboundQty,
                'zoneId',
              );

              childStep.nurseries = updatedNurseries;
              childStep.zones = updatedZones;

              if (!childStep.inboundQty) {
                childStep.inboundQty = 0;
              }
              if (!childStep.qty) {
                childStep.qty = 0;
              }
              childStep.qty = childStep.qty + moveInstanceStep.outboundQty;
              childStep.inboundQty =
                childStep.inboundQty + moveInstanceStep.outboundQty;

              if (!childStep.actualStartDate) {
                childStep.actualStartDate = moveInstanceStep.moveDate;
              }
              if (!childStep.workflowInstanceStepLogs) {
                childStep.workflowInstanceStepLogs = [];
              }
              if (moveInstanceStep.outboundQty > 0) {
                childStep.workflowInstanceStepLogs.push({
                  qty: moveInstanceStep.outboundQty,
                  movement: 1,
                  date: moveInstanceStep.moveDate,
                  nurseryId: moveInstanceStep.destinationNurseryId,
                  zoneId: moveInstanceStep.destinationZoneId,
                  stageMoveType: InstanceStageMoveType.FORWARD,
                  createdDate: new Date(),
                });
              }
            }
            const wokrflowUpdateObject = {
              updatedDate: new Date(),
              updatedBy: customerId,
              recentMovedStage: currentStep.name,
              workflowInstanceSteps: workflowInstance.workflowInstanceSteps,
            };

            return this.updateWorkflowInstance(
              workflowInstanceId,
              wokrflowUpdateObject,
              isFarmOpen,
            );
          } else {
            throw BadRequestHTTPException(
              "sum of mortality and crops can't be greater than current stage quantity ",
            );
          }
        }
      } else {
        throw BadRequestHTTPException('currentStep is missing.');
      }
    } else {
      throw BadRequestHTTPException('lifecycle should be in the running stage');
    }
    return workflowInstance;
  }

  findCurrentStep(steps: WorkflowInstanceStep[], stepId: string) {
    const currentStep: WorkflowInstanceStep | undefined = steps.find(
      (x) => x.stepId === stepId,
    );
    return currentStep;
  }

  findChildStep(steps: WorkflowInstanceStep[], stepId: string) {
    const childNode: WorkflowInstanceStep | undefined = steps.find(
      (x) => x.parentId === stepId,
    );
    return childNode;
  }

  createVisualTree(
    allSteps: WorkflowInstanceStep[],
    currentStep: WorkflowInstanceStep | undefined = undefined,
    result: WorkflowInstanceStep[] = [],
    qty: number,
    parentEndDate: Date | undefined,
    startDate: Date | undefined,
    isFarmOpen: boolean,
    nurseries?: Nursery[],
    zones?: Zone[],
  ) {
    const step: WorkflowInstanceStep | undefined =
      currentStep || allSteps.find((x) => !x?.parentId);
    // TODO: enforce single
    if (!step) return null;
    if (step) {
      if (!step.parentId) {
        //first node

        const updateWorkflowInstanceStepLogs: any[] = [];

        if (!isFarmOpen && this.isGerminationOrNurseryStage(step.name)) {
          nurseries?.forEach((nursery) => {
            updateWorkflowInstanceStepLogs.push({
              qty: nursery.qty,
              movement: 1,
              date: startDate ? startDate : new Date(),
              nurseryId: nursery.nurseryId,
              zoneId: null,
              stageMoveType: InstanceStageMoveType.FORWARD,
              createdDate: new Date(),
            });
          });
        } else {
          zones?.forEach((zone) => {
            updateWorkflowInstanceStepLogs.push({
              qty: zone.qty,
              movement: 1,
              date: startDate ? startDate : new Date(),
              nurseryId: null,
              zoneId: zone.zoneId,
              stageMoveType: InstanceStageMoveType.FORWARD,
              createdDate: new Date(),
            });
          });
        }

        parentEndDate = moment(startDate).add(step.duration, 'days').toDate();
        step.startDate = startDate;
        step.actualStartDate = startDate;
        step.inboundQty = qty;
        step.qty = qty;
        step.endDate = parentEndDate;
        step.nurseries = nurseries;
        step.zones = zones;
        step.workflowInstanceStepLogs = updateWorkflowInstanceStepLogs;
      } else {
        step.startDate = moment(parentEndDate).add(1, 'days').toDate();
        step.endDate = moment(parentEndDate)
          .add(1 + step.duration, 'days')
          .toDate();
        parentEndDate = moment(parentEndDate)
          .add(step.duration, 'days')
          .toDate();
      }

      result.push(step);
    }
    const childStep: WorkflowInstanceStep | undefined = allSteps.find(
      (x) => x.parentId === step.stepId,
    );
    {
      childStep &&
        this.createVisualTree(
          allSteps,
          childStep,
          result,
          qty,
          parentEndDate,
          undefined,
          isFarmOpen,
          undefined,
          undefined,
        );
    }
    return result;
  }

  async deleteWorkflowInstance(workflowInstanceId: string): Promise<void> {
    this.workflowInstanceRepo.deleteWorkflowInstance(workflowInstanceId);
  }

  async getBatchCount(id: string): Promise<{ batchCount: number }> {
    return this.workflowInstanceRepo.getBatchCount(id);
  }

  async getHarvestBatchExpectedRevenue(farmId: string): Promise<any> {
    return this.workflowInstanceRepo.getHarvestBatchExpectedRevenue(farmId);
  }

  async addPlantPhysiology(
    workflowInstanceId: string,
    workflowInstanceStepId: string,
    plantPhysiology: PlantPhysiologyDTO,
    customerId: string,
    isFarmOpen: boolean,
    currentUser: ReqUser,
  ): Promise<InstanceEntity> {
    // Get workflow instance
    const workflowInstance =
      await this.workflowInstanceRepo.getOneworkflowInstance(
        workflowInstanceId,
      );

    // Validate workflow exists and is running
    if (!workflowInstance) {
      throw new NotFoundException(
        `Workflow instance not found with id: ${workflowInstanceId}`,
      );
    }

    // if (workflowInstance.status !== 'RUNNING') {
    //   throw BadRequestHTTPException('lifecycle should be in the running stage');
    // }

    // Find current step
    const currentStep = this.findCurrentStep(
      workflowInstance.workflowInstanceSteps,
      workflowInstanceStepId,
    );

    if (!currentStep) {
      throw BadRequestHTTPException('currentStep is missing');
    }

    // Check for duplicate plantNumber in current step
    if (
      currentStep.plantPhysiology?.some(
        (p) => p.plantNumber === plantPhysiology.plantNumber,
      )
    ) {
      throw new FieldLevelException([
        createFieldError(
          'ERR_DUPLICATE_PLANT_NUMBER',
          `Plant number ${plantPhysiology.plantNumber} already exists`,
          'plantNumber',
          'error',
        ),
      ]);
    }

    // Add plant physiology data to current step
    if (!currentStep.plantPhysiology) {
      currentStep.plantPhysiology = [];
    }

    // Add timestamp, user info, and ensure ID exists
    const physiologyWithMeta = {
      ...plantPhysiology,
      id: plantPhysiology.id || randomUUID(),
    };

    currentStep.plantPhysiology.push(physiologyWithMeta);

    // Update workflow instance
    const workflowUpdateObject = {
      updatedDate: new Date(),
      updatedBy: customerId,
      workflowInstanceSteps: workflowInstance.workflowInstanceSteps,
    };

    return this.updateWorkflowInstance(
      workflowInstanceId,
      workflowUpdateObject,
      isFarmOpen,
      currentUser,
    );
  }

  async updatePlantPhysiology(
    workflowInstanceId: string,
    workflowInstanceStepId: string,
    physiologyId: string,
    plantPhysiology: UpdatePlantPhysiologyDTO,
    customerId: string,
    isFarmOpen: boolean,
  ): Promise<InstanceEntity> {
    // Get workflow instance
    const workflowInstance =
      await this.workflowInstanceRepo.getOneworkflowInstance(
        workflowInstanceId,
      );

    // Validate workflow exists and is running
    if (!workflowInstance) {
      throw new NotFoundException(
        `Workflow instance not found with id: ${workflowInstanceId}`,
      );
    }

    // if (workflowInstance.status !== 'RUNNING') {
    //   throw BadRequestHTTPException('lifecycle should be in the running stage');
    // }

    // Find current step
    const currentStep = this.findCurrentStep(
      workflowInstance.workflowInstanceSteps,
      workflowInstanceStepId,
    );

    if (!currentStep) {
      throw BadRequestHTTPException('currentStep is missing');
    }

    // Find and update the specific physiology record
    if (
      !currentStep.plantPhysiology ||
      currentStep.plantPhysiology.length === 0
    ) {
      throw new NotFoundException(
        'No plant physiology records found for this step',
      );
    }

    if (plantPhysiology.plantNumber) {
      const isDuplicate = currentStep.plantPhysiology.some(
        (p) =>
          p.plantNumber === plantPhysiology.plantNumber &&
          p.id !== physiologyId,
      );

      if (isDuplicate) {
        throw new FieldLevelException([
          createFieldError(
            'ERR_DUPLICATE_PLANT_NUMBER',
            `Plant number ${plantPhysiology.plantNumber} already exists`,
            'plantNumber',
            'error',
          ),
        ]);
      }
    }

    const physiologyIndex = currentStep.plantPhysiology.findIndex(
      (p) => p.id === physiologyId,
    );

    if (physiologyIndex === -1) {
      throw new NotFoundException(
        `Plant physiology record not found with id: ${physiologyId}`,
      );
    }

    // Deep merge the physiology update
    const existingPhysiology = currentStep.plantPhysiology[physiologyIndex];
    const updatedPhysiology = {
      ...existingPhysiology,
      plantNumber:
        plantPhysiology.plantNumber ?? existingPhysiology.plantNumber,
      growthParameters: {
        ...existingPhysiology.growthParameters,
        ...plantPhysiology.growthParameters,
      },
      visualParameters: {
        ...existingPhysiology.visualParameters,
        ...plantPhysiology.visualParameters,
      },
      functionalParameters: {
        ...existingPhysiology.functionalParameters,
        ...plantPhysiology.functionalParameters,
      },
    };

    // Update the record
    currentStep.plantPhysiology[physiologyIndex] = updatedPhysiology;

    // Update workflow instance
    const workflowUpdateObject = {
      updatedDate: new Date(),
      updatedBy: customerId,
      workflowInstanceSteps: workflowInstance.workflowInstanceSteps,
    };

    return this.updateWorkflowInstance(
      workflowInstanceId,
      workflowUpdateObject,
      isFarmOpen,
    );
  }

  async deletePlantPhysiology(
    workflowInstanceId: string,
    workflowInstanceStepId: string,
    physiologyId: string,
    customerId: string,
    isFarmOpen: boolean,
  ): Promise<void> {
    // Get workflow instance
    const workflowInstance =
      await this.workflowInstanceRepo.getOneworkflowInstance(
        workflowInstanceId,
      );

    // Validate workflow exists and is running
    if (!workflowInstance) {
      throw new NotFoundException(
        `Workflow instance not found with id: ${workflowInstanceId}`,
      );
    }

    if (workflowInstance.status !== 'RUNNING') {
      throw BadRequestHTTPException('lifecycle should be in the running stage');
    }

    // Find current step
    const currentStep = this.findCurrentStep(
      workflowInstance.workflowInstanceSteps,
      workflowInstanceStepId,
    );

    if (!currentStep) {
      throw BadRequestHTTPException('currentStep is missing');
    }

    // Find and remove the specific physiology record
    if (
      !currentStep.plantPhysiology ||
      currentStep.plantPhysiology.length === 0
    ) {
      throw new NotFoundException(
        'No plant physiology records found for this step',
      );
    }

    const physiologyIndex = currentStep.plantPhysiology.findIndex(
      (p) => p.id === physiologyId,
    );

    if (physiologyIndex === -1) {
      throw new NotFoundException(
        `Plant physiology record not found with id: ${physiologyId}`,
      );
    }

    // Remove the record
    currentStep.plantPhysiology.splice(physiologyIndex, 1);

    // Update workflow instance
    const workflowUpdateObject = {
      updatedDate: new Date(),
      updatedBy: customerId,
      workflowInstanceSteps: workflowInstance.workflowInstanceSteps,
    };

    await this.updateWorkflowInstance(
      workflowInstanceId,
      workflowUpdateObject,
      isFarmOpen,
    );
  }
  async updateInstancesWithStage(
    stageId: string,
    stageData: { name: string; description: string },
    organisationId: string,
  ): Promise<void> {
    try {
      const instances = await this.workflowInstanceRepo.getInstancesByStageId(
        stageId,
        organisationId,
      );

      if (instances.length === 0) {
        return;
      }

      const updatePromises = instances.map(async (instance) => {
        const updatedSteps = instance.workflowInstanceSteps.map((step: any) => {
          if (step.stepId === stageId) {
            return {
              ...step,
              name: stageData.name,
              description: stageData.description,
            };
          }
          return step;
        });

        await this.workflowInstanceRepo.updateInstanceSteps(
          instance.workflowInstanceId,
          updatedSteps,
        );
      });

      await Promise.all(updatePromises);
    } catch (error) {
      throw error;
    }
  }

  async removeStageFromInstances(
    stageId: string,
    organisationId: string,
  ): Promise<void> {
    try {
      const instances = await this.workflowInstanceRepo.getInstancesByStageId(
        stageId,
        organisationId,
      );

      if (instances.length === 0) {
        return;
      }

      const updatePromises = instances.map(async (instance) => {
        const filteredSteps = instance.workflowInstanceSteps.filter(
          (step: any) => step.stepId !== stageId,
        );

        const updatedSteps = filteredSteps
          .sort((a: any, b: any) => a.sequence - b.sequence)
          .map((step: any, index: number) => ({
            ...step,
            sequence: index + 1,
          }));

        await this.workflowInstanceRepo.updateInstanceSteps(
          instance.workflowInstanceId,
          updatedSteps,
        );
      });

      await Promise.all(updatePromises);
    } catch (error) {
      throw error;
    }
  }

  // Add this helper method to InstanceService
  public async populateInstanceSteps(
    workflowInstanceSteps: any[],
  ): Promise<any[]> {
    if (!workflowInstanceSteps || workflowInstanceSteps.length === 0) {
      return workflowInstanceSteps;
    }

    return Promise.all(
      workflowInstanceSteps.map(async (step) => {
        // If name are already populated, return as is
        if (step.name) {
          return step;
        }

        try {
          // Fetch stage details from StageService
          const stageDetails = await this.stageService.getStageById(
            step.stepId,
          );

          return {
            ...step,
            name: step.name || stageDetails.name,
            description: step.description || stageDetails.description,
            type: step.type || stageDetails.type,
          };
        } catch (error) {
          // If stage not found, keep step as is but log warning
          console.warn(
            `Stage not found for stepId: ${step.stepId}`,
            error.message,
          );
          return {
            ...step,
            name: step.name || null,
            description: step.description || null,
            type: step.type || null,
          };
        }
      }),
    );
  }

  // Add this method to instance.service.ts
  async hasRunningOrCompletedInstancesWithStage(
    stageId: string,
    organisationId: string,
  ): Promise<{ hasInstances: boolean; instances: InstanceEntity[] }> {
    try {
      const instances =
        await this.workflowInstanceRepo.getRunningOrCompletedInstancesByStageId(
          stageId,
          organisationId,
        );

      return {
        hasInstances: instances.length > 0,
        instances: instances,
      };
    } catch (error) {
      throw error;
    }
  }
}
