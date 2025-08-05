import { Injectable } from '@nestjs/common';
import {
  CreateInstanceEntity,
  ExtendedInstanceDto,
  InstanceEntity,
  UpdateInstanceEntity,
} from '@workflow/entity/instance.entity';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { BaseRepository } from '@shared/repo/base.repo';
import { PrismaQueryExecute } from '@shared/database/prisma.query.execute';
import { QueryBuilder } from '@shared/database/prisma.query';
import { getTimelineBasedOnRecentInstance } from '@shared/utils/getLastQuaterDateRange';
import { TimelineType } from '@analytics/dto/analytics.dto';
import { HarvestRevenue } from '@cost-management/dto/revenue.analysis.dto';

@Injectable()
export class InstanceRepo extends BaseRepository<InstanceEntity> {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
    private prismaQuery: PrismaQueryExecute,
    private queryBuild: QueryBuilder,
  ) {
    super(prismaQuery, prisma.workflowInstance);
  }

  async addWorkflowInstance(
    workflowInstance: CreateInstanceEntity,
  ): Promise<InstanceEntity> {
    return this.prismaRepo.insertOne(
      this.prisma.workflowInstance,
      workflowInstance,
    );
  }

  async getAllworkflowInstance(polyhouseId: string): Promise<InstanceEntity[]> {
    return this.prismaRepo.findMany(
      this.prisma.workflowInstance,
      {
        polyhouseId,
      },
      undefined,
      undefined,
      { createdDate: 'desc' },
    );
  }

  async getAllFarmWorkflowInstance(farmId: string): Promise<InstanceEntity[]> {
    return this.prismaRepo.findMany(
      this.prisma.workflowInstance,
      {
        farmId,
      },
      undefined,
      undefined,
      { createdDate: 'desc' },
    );
  }

  async getAllWorkflowInstanceByFarmId(
    farmId: string,
  ): Promise<ExtendedInstanceDto[]> {
    return this.prismaRepo.findMany(
      this.prisma.workflowInstance,
      {
        farmId,
      },
      undefined,
      undefined,
      { createdDate: 'desc' },
    );
  }

  async getAllWorkflowInstanceByOrganisationId(
    organisationId: string,
  ): Promise<ExtendedInstanceDto[]> {
    return this.prismaRepo.findMany(
      this.prisma.workflowInstance,
      {
        organisationId,
      },
      undefined,
      undefined,
      { createdDate: 'desc' },
    );
  }

  async getWorkflowInstances(farmId: string): Promise<{
    instances: InstanceEntity[];
    timeline: TimelineType;
  }> {
    const allInstances = await this.findMany(
      this.queryBuild
        .FindBuilder()
        .Where({ farmId: farmId })
        .OrderBy({ startedOn: 'asc' }),
    );

    if (allInstances.length === 0) {
      return {
        instances: [],
        timeline: {
          lastQuarter: '',
          runningMonths: [],
        },
      };
    }

    const lastStartedOn = allInstances[allInstances.length - 1].startedOn;

    const { startDate, timeline } =
      getTimelineBasedOnRecentInstance(lastStartedOn);

    const filteredInstances = allInstances.filter(
      (instance) =>
        instance.startedOn >= startDate && instance.startedOn <= lastStartedOn,
    );

    return {
      instances: filteredInstances,
      timeline: { ...timeline },
    };
  }

  async getOneworkflowInstance(
    workflowInstanceId: string,
  ): Promise<InstanceEntity> {
    return this.prismaRepo.findUnique(this.prisma.workflowInstance, {
      workflowInstanceId,
    });
  }

  async getOneworkflowInstanceWithTransaction(
    workflowInstanceId: string,
  ): Promise<InstanceEntity> {
    return this.prismaRepo.findUniqueWithTransaction(
      this.prisma.$transaction,
      this.prisma.workflowInstance,
      { workflowInstanceId },
    );
  }

  async updateWorkflowInstance(
    workflowInstanceId: string,
    workflowInstance: UpdateInstanceEntity,
  ): Promise<InstanceEntity> {
    return this.prismaRepo.update(
      this.prisma.workflowInstance,
      { workflowInstanceId },
      workflowInstance,
    );
  }

  async deleteWorkflowInstance(workflowInstanceId: string): Promise<void> {
    await this.prismaRepo.deleteOne(
      this.prisma.workflowInstance,
      workflowInstanceId,
    );
  }

  async getHarvestBatchExpectedRevenue(
    farmId: string,
  ): Promise<HarvestRevenue> {
    const harvestRev = await this.aggregate(
      this.queryBuild
        .Aggregate()
        .Match({ farmId: farmId })
        .Unwind({
          path: '$batches',
        })
        .Group({
          _id: null,
          sum: {
            $sum: {
              $multiply: ['$batches.qty', '$batches.pricePerUnit'],
            },
          },
        }),
    );

    let total = 0;

    if (harvestRev.length > 0) {
      total = harvestRev[0].sum;
    }

    return {
      total: total,
    };
  }

  async getBatchCount(id: string): Promise<{ batchCount: number }> {
    let where;
    if (id.startsWith('fm')) {
      where = {
        farmId: id,
      };
    } else if (id.startsWith('pl')) {
      where = {
        polyhouseId: id,
      };
    }
    const instances: InstanceEntity[] = await this.prismaRepo.findMany(
      this.prisma.workflowInstance,
      where,
    );
    let total = 0;
    instances.map((ins) => {
      if (ins?.batches) {
        total += ins.batches.length;
      }
    });

    return {
      batchCount: total,
    };
  }

  async getInstancesByStageId(
    stageId: string,
    organisationId: string,
  ): Promise<InstanceEntity[]> {
    try {
      return this.prismaRepo.findMany(this.prisma.workflowInstance, {
        AND: [
          { organisationId: organisationId },
          {
            status: {
              notIn: ['RUNNING', 'COMPLETED'],
            },
          },
          {
            workflowInstanceSteps: {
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

  async updateInstanceSteps(
    workflowInstanceId: string,
    steps: any,
  ): Promise<InstanceEntity> {
    try {
      return this.prismaRepo.update(
        this.prisma.workflowInstance,
        { workflowInstanceId },
        {
          workflowInstanceSteps: steps,
          updatedDate: new Date(),
        },
      );
    } catch (error) {
      throw error;
    }
  }

  async removeStageFromInstances(
    stageId: string,
    organisationId: string,
  ): Promise<void> {
    try {
      const instances = await this.getInstancesByStageId(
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

        await this.updateInstanceSteps(
          instance.workflowInstanceId,
          updatedSteps,
        );
      });

      await Promise.all(updatePromises);
    } catch (error) {
      throw error;
    }
  }

  async getRunningOrCompletedInstancesByStageId(
    stageId: string,
    organisationId: string,
  ): Promise<InstanceEntity[]> {
    try {
      return this.prismaRepo.findMany(this.prisma.workflowInstance, {
        AND: [
          { organisationId: organisationId },
          {
            status: {
              in: ['RUNNING', 'COMPLETED'], // Check for both RUNNING and COMPLETED
            },
          },
          {
            workflowInstanceSteps: {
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
}
