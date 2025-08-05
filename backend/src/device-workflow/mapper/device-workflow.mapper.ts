import { generateObjectId } from '@shared/database/mng-utils';
import {
  CreateDeviceWorkflowDto,
  DeviceWorkflowResponseDto,
  DeviceWorkflowStepResponseDto,
} from '../dto/device-workflow.dto';
import {
  DeviceWorkflow,
  DeviceWorkflowDocument,
} from '../entity/device-workflow.entity';
import { StepService } from '../step/step.service';
import { ControlService } from '@farm/device/control.service';

export class DeviceWorkflowMapper {
  static toModel(dto: CreateDeviceWorkflowDto): Partial<DeviceWorkflow> {
    return {
      name: dto.name,
      mainControlId: dto.mainControlId,
      retryCount: dto.retryCount,
      steps: dto.steps.map((step) => ({
        stepId: step.stepId,
        label: step.label,
        sequence: step.sequence,
        controlId: step.controlId,
        state: step.state,
      })),
    };
  }

  static async toResponseDto(
    workflow: DeviceWorkflowDocument,
    stepService: StepService,
    controlService: ControlService,
  ): Promise<DeviceWorkflowResponseDto> {
    // Map steps and populate step details
    const mappedSteps: DeviceWorkflowStepResponseDto[] = await Promise.all(
      workflow.steps.map(async (step) => {
        const stepDetails = await stepService.findOne(step.stepId);
        const control = await controlService.getControlById(step.controlId);

        return {
          stepId: step.stepId,
          label: step.label,
          sequence: step.sequence,
          controlId: step.controlId,
          state: step.state,
          stepDetails: stepDetails,
          controlDetails: control,
        };
      }),
    );

    const control = await controlService.getControlById(workflow.mainControlId);

    return {
      id: workflow._id.toString(),
      name: workflow.name,
      mainControlId: workflow.mainControlId,
      mainControlDetails: control as any,
      farmId: workflow.farmId,
      orgId: workflow.orgId,
      retryCount: workflow.retryCount,
      steps: mappedSteps,
      createdAt: workflow.createdAt.getTime(),
      updatedAt: workflow.updatedAt.getTime(),
    };
  }

  static toSingleResponseDto(
    workflow: DeviceWorkflowDocument,
  ): DeviceWorkflowResponseDto {
    return {
      id: workflow?._id?.toString(),
      name: workflow?.name,
      mainControlId: workflow?.mainControlId,
      farmId: workflow?.farmId,
      orgId: workflow?.orgId,
      retryCount: workflow?.retryCount,
      steps: workflow?.steps,
      createdAt: workflow?.createdAt?.getTime(),
      updatedAt: workflow?.updatedAt?.getTime(),
    };
  }

  static async toInternalResponseDto(
    workflow: DeviceWorkflowDocument,
    stepService: StepService,
  ): Promise<DeviceWorkflowResponseDto> {
    // Map steps and populate step details
    const mappedSteps: DeviceWorkflowStepResponseDto[] = await Promise.all(
      workflow.steps.map(async (step) => {
        const stepDetails = await stepService.findOne(step.stepId);
        return {
          stepId: step.stepId,
          label: step.label,
          sequence: step.sequence,
          controlId: step.controlId,
          state: step.state,
          stepDetails: stepDetails,
          dependencies: step.dependencies || [],
        };
      }),
    );

    return {
      id: workflow._id.toString(),
      name: workflow.name,
      mainControlId: workflow.mainControlId,
      farmId: workflow.farmId,
      orgId: workflow.orgId,
      retryCount: workflow.retryCount,
      steps: mappedSteps,
      createdAt: workflow.createdAt.getTime(),
      updatedAt: workflow.updatedAt.getTime(),
    };
  }

  static toCreateDto(workflow: DeviceWorkflow): CreateDeviceWorkflowDto {
    return {
      name: workflow.name,
      mainControlId: workflow.mainControlId,
      retryCount: workflow.retryCount,
      steps: workflow.steps.map((step) => ({
        stepId: step.stepId || generateObjectId(),
        label: step.label,
        sequence: step.sequence,
        controlId: step.controlId,
        state: step.state,
      })),
    };
  }
}
