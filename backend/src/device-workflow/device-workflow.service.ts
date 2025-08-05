import { ReqUser } from '@auth/dto/login.auth.dto';
import { ControlRepository } from '@farm/device/repo/control.repo';
import { Injectable } from '@nestjs/common';
import {
  BadRequestHTTPException,
  NotFoundHTTPException,
} from '@shared/error/error';
import { delay } from '@shared/utils/utils';
import { AuditLogService } from 'audit-log/audit-log.service';
import { AuditAction } from 'audit-log/dto/create-audit-log.dto';
import { Job, Queue, QueueEvents, Worker } from 'bullmq';
import IORedis from 'ioredis';
import {
  DependencyLabel,
  workflowDependencyRules,
} from './config/workflow-dependency-rules';
import {
  CreateDeviceWorkflowDto,
  DeviceWorkflowResponseDto,
  DeviceWorkflowStepDto,
  UpdateDeviceWorkflowDto,
} from './dto/device-workflow.dto';
import { DeviceWorkflowMapper } from './mapper/device-workflow.mapper';
import { DeviceWorkflowRepository } from './repo/device-workflow.repo';
import { StepExecutorService } from './services/step-executor.service';
import { StepState } from './step/dto/step.dto';
import { StepService } from './step/step.service';
import { ControlService } from '@farm/device/control.service';
import { DEVICE_WORKFLOW_STATUS } from '@shared/utils/event.constant';
import { EventEmitter2 } from '@nestjs/event-emitter';

let redisConfig = {
  connection: new IORedis('redis://localhost:6379', {
    maxRetriesPerRequest: null,
  }),
};

@Injectable()
export class DeviceWorkflowService {
  private queues = new Map<string, Queue>();
  private workers = new Map<string, Worker>();

  constructor(
    private readonly deviceWorkflowRepo: DeviceWorkflowRepository,
    private readonly stepService: StepService,
    private readonly controlRepo: ControlRepository,
    private readonly stepExecutor: StepExecutorService,
    private readonly auditLogService: AuditLogService,
    private readonly controlService: ControlService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private attachDependenciesToSteps(
    steps: DeviceWorkflowStepDto[],
  ): DeviceWorkflowStepDto[] {
    return steps.map((step, index) => {
      const matchingRules = workflowDependencyRules.filter((rule) =>
        rule.condition(index),
      );

      const dependencies = matchingRules.reduce((acc, rule) => {
        const dtoDependencies = rule.dependencies.map((dep) => ({
          label: dep.label as DependencyLabel,
          type: dep.type,
          required: dep.required,
        }));
        return [...acc, ...dtoDependencies];
      }, [] as any[]);

      return {
        ...step,
        dependencies,
      };
    });
  }

  private async validateWorkflow(
    mainControlId: string,
    steps: DeviceWorkflowStepDto[],
  ) {
    const mainControlExists = await this.controlRepo.getControlById(
      mainControlId,
    );
    if (!mainControlExists) {
      throw NotFoundHTTPException(
        `Main control with ID ${mainControlId} not found`,
      );
    }

    const mainControlStep = steps.find(
      (step) => step.controlId === mainControlId,
    );
    if (!mainControlStep) {
      throw BadRequestHTTPException(
        'Main control ID must be included in steps array',
      );
    }

    const controlStateMap = new Map<string, Set<StepState>>();

    const validationPromises = steps.map(async (step) => {
      const stepExists = await this.stepService.findOne(step.stepId);
      if (!stepExists) {
        throw NotFoundHTTPException(`Step with ID ${step.stepId} not found`);
      }

      const control = await this.controlRepo.getControlById(step.controlId);
      if (!control) {
        throw NotFoundHTTPException(
          `Control with ID ${step.controlId} not found`,
        );
      }

      if (stepExists.controlComponentId !== control.componentId) {
        throw BadRequestHTTPException(
          `Control component ID mismatch: Step ${stepExists.label} (component ID: ${stepExists.controlComponentId}) is not compatible with Control ${control.label} (component ID: ${control.componentId})`,
        );
      }

      if (!controlStateMap.has(step.controlId)) {
        controlStateMap.set(step.controlId, new Set([step.state]));
      } else {
        const existingStates = controlStateMap.get(step.controlId)!;
        if (existingStates.has(step.state)) {
          throw BadRequestHTTPException(
            `Duplicate state "${step.state}" found for control ID ${step.controlId}`,
          );
        }
        existingStates.add(step.state);
      }
    });

    await Promise.all(validationPromises);

    this.validateSequences(steps);
  }

  private validateSequences(steps: DeviceWorkflowStepDto[]) {
    const sequences = steps.map((step) => step.sequence);
    if (new Set(sequences).size !== sequences.length) {
      throw BadRequestHTTPException(
        'Duplicate sequence numbers are not allowed',
      );
    }

    const sortedSequences = [...sequences].sort((a, b) => a - b);
    for (let i = 0; i < sortedSequences.length; i++) {
      if (sortedSequences[i] !== i + 1) {
        throw BadRequestHTTPException(
          'Sequence numbers must be consecutive starting from 1',
        );
      }
    }
  }

  private async validateMainControlUniqueness(
    mainControlId: string,
    farmId: string,
  ) {
    const existingWorkflow = await this.deviceWorkflowRepo.findByMainControlId(
      mainControlId,
      farmId,
    );

    if (existingWorkflow) {
      throw BadRequestHTTPException(
        `Control ID ${mainControlId} is already assigned as main control in workflow: ${existingWorkflow.name}`,
      );
    }
  }

  async create(
    dto: CreateDeviceWorkflowDto & { farmId: string; orgId: string },
  ) {
    // await this.validateMainControlUniqueness(dto.mainControlId, dto.farmId);

    await this.validateWorkflow(dto.mainControlId, dto.steps);

    const stepsWithDependencies = this.attachDependenciesToSteps(
      [...dto.steps].sort((a, b) => a.sequence - b.sequence),
    );

    const workflow = await this.deviceWorkflowRepo.create({
      ...dto,
      steps: stepsWithDependencies,
    });

    return DeviceWorkflowMapper.toResponseDto(
      workflow,
      this.stepService,
      this.controlService,
    );
  }

  async update(
    id: string,
    dto: UpdateDeviceWorkflowDto & { farmId: string; orgId: string },
  ): Promise<any> {
    const existingWorkflow = await this.deviceWorkflowRepo.findById(id);
    if (!existingWorkflow) {
      throw NotFoundHTTPException(`Workflow with ID ${id} not found`);
    }

    const mergedData = {
      ...existingWorkflow,
      ...dto,
      steps: dto.steps || existingWorkflow.steps,
    };

    if (dto.mainControlId || dto.steps) {
      const mainControlId = dto.mainControlId || existingWorkflow.mainControlId;
      const steps = dto.steps || existingWorkflow.steps;

      if (
        dto.mainControlId &&
        dto.mainControlId !== existingWorkflow.mainControlId
      ) {
        const existingWithMainControl =
          await this.deviceWorkflowRepo.findByMainControlId(
            mainControlId,
            mergedData.farmId,
          );
        if (
          existingWithMainControl &&
          existingWithMainControl.id.toString() !== id
        ) {
          throw BadRequestHTTPException(
            `Control ID ${mainControlId} is already assigned as main control in workflow: ${existingWithMainControl.name}`,
          );
        }
      }

      await this.validateWorkflow(mainControlId, steps);
    }

    if (dto.steps) {
      const stepsWithDependencies = this.attachDependenciesToSteps(
        [...dto.steps].sort((a, b) => a.sequence - b.sequence),
      );
      mergedData.steps = stepsWithDependencies;
    }

    const updatedWorkflow = await this.deviceWorkflowRepo.update(
      id,
      mergedData,
    );
    if (!updatedWorkflow) {
      throw NotFoundHTTPException(`Failed to update workflow with ID ${id}`);
    }

    return DeviceWorkflowMapper.toResponseDto(
      updatedWorkflow,
      this.stepService,
      this.controlService,
    );
  }

  async getDeviceWorkflowsByFarmId(
    farmId: string,
  ): Promise<DeviceWorkflowResponseDto[]> {
    const workflows = await this.deviceWorkflowRepo.getDeviceWorkflowsByFarmId(
      farmId,
    );

    const workflowsWithDetails = await Promise.all(
      workflows.map((workflow) =>
        DeviceWorkflowMapper.toResponseDto(
          workflow,
          this.stepService,
          this.controlService,
        ),
      ),
    );

    return workflowsWithDetails;
  }

  async findByMainControlId(
    mainControlId: string,
    farmId: string,
  ): Promise<DeviceWorkflowResponseDto | null> {
    const workflow = await this.deviceWorkflowRepo.findByMainControlId(
      mainControlId,
      farmId,
    );
    if (!workflow) {
      return null;
    }

    return DeviceWorkflowMapper.toInternalResponseDto(
      workflow,
      this.stepService,
    );
  }

  private async processWorkflowInBackground(
    queueName: string,
    steps: any[] | any,
    workflowId: string,
    userId: string,
    retryCount: number = 1,
    options: { delay?: number } = {},
  ): Promise<any> {
    const queueEvents = new QueueEvents(queueName, {
      connection: redisConfig.connection,
    });

    const stepsArray = Array.isArray(steps) ? steps : [steps];

    for (const step of stepsArray) {
      try {
        const job = await this.addJob(
          queueName,
          `step-${step.stepId}`,
          {
            step,
            workflowId,
            userId,
          },
          {
            attempts: retryCount,
            backoff: {
              type: 'fixed',
              delay:
                options.delay !== undefined
                  ? options.delay
                  : step.delay || 2000,
            },
            removeOnComplete: false,
            removeOnFail: false,
          },
        );

        await job.waitUntilFinished(queueEvents);
        const jobState = await job.getState();

        if (jobState === 'failed') {
          await this.logWorkflowFailure(
            workflowId,
            step.stepId,
            step.controlId,
            `Workflow terminated due to failed step: ${step.label}`,
            step.state,
          );

          const queue = await this.getOrCreateQueue(queueName);
          const remainingJobs = await queue.getJobs(['waiting', 'delayed']);
          await Promise.all(remainingJobs.map((job) => job.remove()));

          return {
            success: false,
            failedStep: step.stepId,
            message: `Workflow terminated due to failed step: ${step.label}`,
          };
        }
      } catch (error) {
        await this.logWorkflowFailure(
          workflowId,
          step.stepId,
          step.controlId,
          `Error in workflow execution: ${error.message}`,
          step.state,
        );

        return {
          success: false,
          failedStep: step.stepId,
          message: error.message,
        };
      }
    }

    await this.auditLogService.emit(
      'device-workflow-steps',
      AuditAction.SUCCESS,
      {
        id: workflowId,
        message: `Workflow execution completed successfully`,
      },
    );

    this.eventEmitter.emit(DEVICE_WORKFLOW_STATUS, {
      controlId: null,
      state: 'SUCCESS',
      workflowId: workflowId,
    });

    return {
      success: true,
      message: 'Workflow executed successfully',
    };
  }

  private createWorkflowJobHandler(farmId: string) {
    return async (job: Job): Promise<any> => {
      try {
        const { step, workflowId, userId } = job.data;

        const control = await this.controlRepo.getControlById(step.controlId);
        if (!control) {
          throw NotFoundHTTPException(
            `Control with ID ${step.controlId} not found`,
          );
        }

        const result = await this.stepExecutor.executeStep({
          stepId: step.stepId,
          controlId: step.controlId,
          state: step.state,
          deviceId: control.deviceId as string,
          farmId,
          workflowId,
          userId,
          dependencies: step.dependencies || [],
          sequence: step.sequence,
          queueItemId: '',
        });

        if (!result.success) {
          throw result.error || new Error(result.message);
        }

        if (workflowId !== 'dynamic-workflow') {
          await delay(3);
        }

        return result;
      } catch (error) {
        const { step, workflowId } = job.data;

        if (job.attemptsMade < job.opts.attempts!) {
          // Retrying...
        } else {
          await this.logWorkflowFailure(
            workflowId,
            step.stepId,
            step.controlId,
            `Step ${step.label} failed after ${job.attemptsMade} attempts. Stopping workflow.`,
            step.state,
          );
        }

        throw error;
      }
    };
  }

  private async logWorkflowFailure(
    workflowId: string,
    stepId: string,
    controlId: string,
    message: string,
    stepState: string,
    state: string = 'FAILED',
  ): Promise<void> {
    await this.auditLogService.emit(
      'device-workflow-steps',
      AuditAction.FAILED,
      {
        workflowId,
        id: workflowId || stepId,
        controlId,
        message,
        state: stepState,
      },
    );

    this.eventEmitter.emit(DEVICE_WORKFLOW_STATUS, {
      controlId,
      state,
      workflowId,
    });
  }

  private getOppositeState(state: StepState): StepState {
    switch (state) {
      case StepState.ON:
        return StepState.OFF;
      case StepState.OFF:
        return StepState.ON;
      default:
        return state;
    }
  }

  async runWorkflow(
    workflowId: string,
    farmId: string,
    currentUser: ReqUser,
  ): Promise<any> {
    const workflow = await this.deviceWorkflowRepo.findById(workflowId);

    if (!workflow) {
      throw NotFoundHTTPException(`No workflow found with ID: ${workflowId}`);
    }

    if (!workflow.steps?.length) {
      throw BadRequestHTTPException(
        `Workflow ${workflow.id} has no steps configured`,
      );
    }

    const queueName = `workflow-${farmId}`;

    this.getOrCreateWorker(queueName, this.createWorkflowJobHandler(farmId));

    this.processStepsInBackground(
      queueName,
      workflow.steps,
      workflowId as string,
      currentUser.idUser,
      workflow.retryCount,
    );

    return {
      message: 'Workflow started successfully',
      workflowId: workflowId,
    };
  }

  getOrCreateWorker(queueName: string, handler: (job: Job) => Promise<void>) {
    if (!this.workers.has(queueName)) {
      const worker = new Worker(queueName, handler, {
        connection: redisConfig.connection,
      });
      this.workers.set(queueName, worker);
    }
    return this.workers.get(queueName)!;
  }

  private async getOrCreateQueue(queueName: string) {
    if (!this.queues.has(queueName)) {
      const queue = new Queue(queueName, {
        connection: redisConfig.connection,
      });
      this.queues.set(queueName, queue);
    }
    return this.queues.get(queueName)!;
  }

  private async addJob(
    queueName: string,
    jobName: string,
    payload: any,
    options: any = {},
  ) {
    const queue = await this.getOrCreateQueue(queueName);

    const jobOptions = {
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
      removeOnComplete: false,
      removeOnFail: false,
      ...options,
    };

    try {
      return await queue.add(jobName, payload, jobOptions);
    } catch (error) {
      throw BadRequestHTTPException(error?.message);
    }
  }

  private async processStepsInBackground(
    queueName: string,
    steps: any[],
    workflowId: string,
    userId: string,
    retryCount: number,
  ) {
    return this.processWorkflowInBackground(
      queueName,
      steps,
      workflowId,
      userId,
      retryCount,
    );
  }

  async runControlDirectly(
    controlId: string,
    state: StepState,
    farmId: string,
    currentUser: ReqUser,
  ): Promise<any> {
    const control = await this.controlRepo.getControlById(controlId);
    if (!control) {
      throw NotFoundHTTPException(`Control with ID ${controlId} not found`);
    }

    const existingWorkflow = await this.deviceWorkflowRepo.findByMainControlId(
      controlId,
      farmId,
    );

    if (existingWorkflow) {
      throw NotFoundHTTPException(
        `Workflow with Control ID ${controlId} already exists`,
      );
    }

    const steps = await this.stepService.findAll();
    const defaultStep = steps.find(
      (step) => step.controlComponentId === control.componentId,
    );

    if (!defaultStep) {
      throw BadRequestHTTPException(
        `No default step found for component ID ${control.componentId}`,
      );
    }

    const queueName = `workflow-${farmId}`;

    this.getOrCreateWorker(queueName, this.createWorkflowJobHandler(farmId));

    const dynamicStep = {
      stepId: defaultStep.id,
      label: `Dynamic execution of ${control.label || 'control'}`,
      sequence: 1,
      controlId: controlId,
      state: state,
      dependencies: workflowDependencyRules[0].dependencies,
    };

    this.processDefaultWorkflowInBackground(
      queueName,
      dynamicStep,
      'dynamic-workflow',
      currentUser.idUser,
      1,
    );

    return {
      message: 'Workflow started successfully',
      workflowId: 'dynamic-workflow',
    };
  }

  private async processDefaultWorkflowInBackground(
    queueName: string,
    step: any,
    workflowId: string,
    userId: string,
    retryCount: number,
  ) {
    return this.processWorkflowInBackground(
      queueName,
      step,
      workflowId,
      userId,
      retryCount,
      { delay: 0 },
    );
  }

  async runWorkflowInReverse(
    workflowId: string,
    farmId: string,
    currentUser: ReqUser,
  ): Promise<any> {
    const workflow = await this.deviceWorkflowRepo.findById(workflowId);

    if (!workflow) {
      throw NotFoundHTTPException(`No workflow found with id: ${workflowId}`);
    }

    if (!workflow.steps?.length) {
      throw BadRequestHTTPException(
        `Workflow ${workflow.id} has no steps configured`,
      );
    }

    const queueName = `workflow-${farmId}`;
    this.getOrCreateWorker(queueName, this.createWorkflowJobHandler(farmId));

    const reversedSteps = [...workflow.steps]
      .sort((a, b) => b.sequence - a.sequence)
      .map((step) => ({
        ...step,
        state: this.getOppositeState(step.state),
        label: `Reverse: ${step.label}`,
      }));

    this.processStepsInBackground(
      queueName,
      reversedSteps,
      workflowId,
      currentUser.idUser,
      workflow.retryCount,
    );

    return {
      message: 'Reverse workflow started successfully',
      workflowId: workflow.id,
    };
  }
}
