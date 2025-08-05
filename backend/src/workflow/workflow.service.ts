import { Injectable } from '@nestjs/common';
import {
  CreateWorkflowEntity,
  UpdateWorkflowEntity,
  WorkflowEntity,
} from '@workflow/entity/workflow.entity';
import { WorkflowRepo } from '@workflow/repo/workflow.repo';
import { StageService } from './stage/stage.service';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { StageMapper } from './mapper/stage.mapper';
import { StepType } from './dto/stage.dto';

@Injectable()
export class WorkflowService {
  constructor(
    private workflowRepo: WorkflowRepo,
    private stageService: StageService,
  ) {}

  // Helper function to populate workflow steps with name and description
  private async populateWorkflowSteps(workflowSteps: any[]): Promise<any[]> {
    if (!workflowSteps || workflowSteps.length === 0) {
      return workflowSteps;
    }

    return Promise.all(
      workflowSteps.map(async (step) => {
        // If name is already populated, return as is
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
            name: step.name || stageDetails.name, // Use existing or fetch from stage
            description: step.description || stageDetails.description, // Use existing or fetch from stage
            type: step.type || stageDetails.type, // Use existing or fetch from stage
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
          };
        }
      }),
    );
  }

  async addWorkflow(
    workflow: CreateWorkflowEntity,
    currentUser: ReqUser,
  ): Promise<WorkflowEntity> {
    // Step 1: Process each workflow step
    const processedSteps = [];

    for (const stepInput of workflow.workflowSteps) {
      if (stepInput.stepId) {
        // Use existing step by ID
        processedSteps.push({
          stepId: stepInput.stepId,
          sequence: stepInput.sequence,
          duration: stepInput.duration,
          parentId: stepInput.parentId,
        });
      } else {
        // Create new custom step
        const createStepDto = StageMapper.toCreateStage(
          {
            name: stepInput.name || '',
            description: stepInput.description,
            type: stepInput.type || StepType.GERMINATION,
            organisationId: currentUser.organisationId,
            isDefault: false,
          },
          currentUser,
        );
        const newStep = await this.stageService.createStage(createStepDto);

        processedSteps.push({
          stepId: newStep.id,
          sequence: stepInput.sequence,
          duration: stepInput.duration,
          parentId: stepInput.parentId,
        });
      }
    }

    // Step 2: Create workflow with processed steps
    const workflowData = {
      ...workflow,
      workflowSteps: processedSteps,
    };

    const createdWorkflow = await this.workflowRepo.addWorkflow(workflowData);

    // Step 3: Populate step details before returning
    const populatedSteps = await this.populateWorkflowSteps(
      createdWorkflow.workflowSteps,
    );

    return {
      ...createdWorkflow,
      workflowSteps: populatedSteps,
    };
  }

  async addWorkflowList(
    workflow: CreateWorkflowEntity[],
  ): Promise<WorkflowEntity[]> {
    const createdWorkflows = await this.workflowRepo.addWorkflowList(workflow);

    // Populate step details for each workflow
    const populatedWorkflows = await Promise.all(
      createdWorkflows.map(async (workflow) => {
        const populatedSteps = await this.populateWorkflowSteps(
          workflow.workflowSteps,
        );
        return { ...workflow, workflowSteps: populatedSteps };
      }),
    );

    return populatedWorkflows;
  }

  async getAllWorkflow(organisationId: string): Promise<WorkflowEntity[]> {
    const workflows = await this.workflowRepo.getAllWorkflow(organisationId);

    // Populate step details for each workflow
    const populatedWorkflows = await Promise.all(
      workflows.map(async (workflow) => {
        const populatedSteps = await this.populateWorkflowSteps(
          workflow.workflowSteps,
        );
        return { ...workflow, workflowSteps: populatedSteps };
      }),
    );

    return populatedWorkflows;
  }

  async getOneWorkflow(workflowId: string): Promise<WorkflowEntity> {
    const workflow = await this.workflowRepo.getOneWorkflow(workflowId);

    // Populate step details
    const populatedSteps = await this.populateWorkflowSteps(
      workflow.workflowSteps,
    );

    return {
      ...workflow,
      workflowSteps: populatedSteps,
    };
  }

  async updateWorkflow(
    workflowId: string,
    workflow: UpdateWorkflowEntity,
    currentUser: ReqUser, // Add currentUser parameter
  ): Promise<WorkflowEntity> {
    // Step 1: Process each workflow step (same logic as addWorkflow)
    const processedSteps = [];

    if (workflow.workflowSteps && workflow.workflowSteps.length > 0) {
      for (const stepInput of workflow.workflowSteps) {
        if (stepInput.stepId) {
          // Use existing step by ID
          processedSteps.push({
            stepId: stepInput.stepId,
            sequence: stepInput.sequence,
            duration: stepInput.duration,
            parentId: stepInput.parentId,
          });
        } else {
          // Create new custom step (same logic as addWorkflow)
          const createStepDto = StageMapper.toCreateStage(
            {
              name: stepInput.name || '',
              description: stepInput.description,
              type: stepInput.type || StepType.GERMINATION,
              organisationId: currentUser.organisationId,
              isDefault: false,
            },
            currentUser,
          );
          const newStep = await this.stageService.createStage(createStepDto);

          processedSteps.push({
            stepId: newStep.id,
            sequence: stepInput.sequence,
            duration: stepInput.duration,
            parentId: stepInput.parentId,
          });
        }
      }

      // Update workflow data with processed steps
      workflow.workflowSteps = processedSteps;
    }

    // Step 2: Update workflow with processed steps
    const updatedWorkflow = await this.workflowRepo.updateWorkflow(
      workflowId,
      workflow,
    );

    // Step 3: Populate step details before returning
    const populatedSteps = await this.populateWorkflowSteps(
      updatedWorkflow.workflowSteps,
    );

    return {
      ...updatedWorkflow,
      workflowSteps: populatedSteps,
    };
  }

  async deleteWorkflow(workflowId: string): Promise<void> {
    await this.workflowRepo.deleteWorkflow(workflowId);
  }

  async updateWorkflowsWithStage(
    stageId: string,
    stageData: { name: string; description: string },
    organisationId: string, // Add this parameter
  ): Promise<void> {
    try {
      // Get all workflows that contain this stage for the specific organisation
      const workflows = await this.workflowRepo.getWorkflowsByStageId(
        stageId,
        organisationId,
      );
      if (workflows.length === 0) {
        return;
      }

      // Update each workflow
      const updatePromises = workflows.map(async (workflow) => {
        // workflowSteps is already an array of WorkflowStep[]
        const updatedSteps = workflow.workflowSteps.map((step: any) => {
          if (step.stepId === stageId) {
            return {
              ...step,
              name: stageData.name,
              description: stageData.description,
            };
          }
          return step;
        });

        // Update the workflow with new steps
        await this.workflowRepo.updateWorkflowSteps(
          workflow.workflowId,
          updatedSteps,
        );
      });

      await Promise.all(updatePromises);
    } catch (error) {
      throw error;
    }
  }

  async removeStageFromWorkflows(
    stageId: string,
    organisationId: string,
  ): Promise<void> {
    try {
      // Get all workflows that contain this stage for the specific organisation
      const workflows = await this.workflowRepo.getWorkflowsByStageId(
        stageId,
        organisationId,
      );

      if (workflows.length === 0) {
        return;
      }

      // Update each workflow by removing the stage
      const updatePromises = workflows.map(async (workflow) => {
        // Remove the stage from workflowSteps array
        const filteredSteps = workflow.workflowSteps.filter(
          (step: any) => step.stepId !== stageId,
        );

        // Update sequence numbers to start from 1 and be consecutive
        const updatedSteps = filteredSteps
          .sort((a: any, b: any) => a.sequence - b.sequence) // Sort by original sequence
          .map((step: any, index: number) => ({
            ...step,
            sequence: index + 1, // Update sequence starting from 1
          }));

        // Update the workflow with filtered and resequenced steps
        await this.workflowRepo.updateWorkflowSteps(
          workflow.workflowId,
          updatedSteps,
        );
      });

      await Promise.all(updatePromises);
    } catch (error) {
      throw error;
    }
  }
}
