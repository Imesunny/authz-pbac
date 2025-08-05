import { Injectable } from '@nestjs/common';
import {
  WorkflowEntity,
  CreateWorkflowEntity,
  UpdateWorkflowEntity,
} from '@workflow/entity/workflow.entity';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';

@Injectable()
export class WorkflowRepo {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
  ) {}

  async addWorkflow(Workflow: CreateWorkflowEntity): Promise<WorkflowEntity> {
    return this.prismaRepo.insertOne(this.prisma.workflow, Workflow);
  }

  async addWorkflowList(
    Workflow: CreateWorkflowEntity[],
  ): Promise<WorkflowEntity[]> {
    return this.prismaRepo.insertMany(this.prisma.workflow, Workflow);
  }

  async getAllWorkflow(organisationId: string): Promise<WorkflowEntity[]> {
    return this.prismaRepo.findMany(
      this.prisma.workflow,
      {
        organisationId,
      },
      undefined,
      undefined,
      { createdDate: 'desc' },
    );
  }

  async getOneWorkflow(workflowId: string): Promise<WorkflowEntity> {
    return this.prismaRepo.findUnique(this.prisma.workflow, { workflowId });
  }

  async updateWorkflow(
    workflowId: string,
    workflow: UpdateWorkflowEntity,
  ): Promise<WorkflowEntity> {
    return this.prismaRepo.update(
      this.prisma.workflow,
      { workflowId },
      workflow,
    );
  }

  async deleteWorkflow(workflowId: string): Promise<void> {
    this.prismaRepo.deleteOne(this.prisma.workflow, workflowId);
  }

  async getWorkflowsByStageId(
    stageId: string,
    organisationId: string,
  ): Promise<WorkflowEntity[]> {
    try {
      return this.prismaRepo.findMany(this.prisma.workflow, {
        AND: [
          { organisationId: organisationId },
          {
            workflowSteps: {
              some: {
                stepId: stageId,
              },
            },
          },
        ],
      });
    } catch (error) {
      throw error;
    }
  }

  async updateWorkflowSteps(
    workflowId: string,
    steps: any,
  ): Promise<WorkflowEntity> {
    try {
      return this.prismaRepo.update(
        this.prisma.workflow,
        { workflowId },
        {
          workflowSteps: steps, // Remove the JSON.stringify since steps is already an array
          updatedDate: new Date(),
        },
      );
    } catch (error) {
      throw error;
    }
  }
}
