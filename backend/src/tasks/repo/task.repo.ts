import { Injectable } from '@nestjs/common';

import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import {
  TaskEntity,
  CreateTaskEntity,
  UpdateTaskEntity,
  TaskStatus,
  // UpdateTaskEntity,
} from '@tasks/entity/task.entity';
import { BadRequestHTTPException } from '@shared/error/error';
import { BaseRepository } from '@shared/repo/base.repo';
import { QueryBuilder } from '@database/prisma.query';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { AnalyticsGraphDto } from '@analytics/dto/analytics.dto';
import { RequestContext } from '@shared/context/context.request';
import { getTimelineBasedOnRecentInstance } from '@shared/utils/getLastQuaterDateRange';

export interface ITaskRepo {
  createTask(task: CreateTaskEntity): Promise<TaskEntity>;
  getAllTask(
    id: string,
    skip: number,
    take: number,
    status?: string,
  ): Promise<{ total: number; tasks: TaskEntity[] }>;
  updateTask(id: string, task: UpdateTaskEntity): Promise<TaskEntity>;
  deleteTask(id: string): Promise<void>;
  getTaskCount(id: string): Promise<{ taskCount: number }>;
  getOpenStatusTasks(): Promise<TaskEntity[]>;
}
@Injectable()
export class TaskRepo extends BaseRepository<TaskEntity> implements ITaskRepo {
  constructor(
    public prisma: PrismaService,
    public prismaRepo: PrismaRepository,
    private queryBuild: QueryBuilder,
    private prismaQuery: PrismaQueryExecute,
    private readonly context: RequestContext,
  ) {
    super(prismaQuery, prisma.task);
  }

  async createTask(task: CreateTaskEntity): Promise<TaskEntity> {
    return this.createOne(this.queryBuild.CreateBuilder().Data(task));
  }

  async getAllTask(
    id: string,
    skip: number,
    take: number,
    status?: string,
  ): Promise<{ total: number; tasks: TaskEntity[] }> {
    if (!id || id === 'undefined') {
      throw BadRequestHTTPException('Not valid taskId');
    }
    let where: any;
    if (id.startsWith('pl')) {
      where = {
        polyhouseId: id,
      };
    } else if (id.startsWith('fm')) {
      where = {
        farmId: id,
      };
    } else if (id.startsWith('zn')) {
      where = {
        zoneId: id,
      };
    } else if (id.startsWith('nu')) {
      where = {
        nurseryId: id,
      };
    }
    if (status) where.status = status;
    where.organisationId = this.context.getOrganisationId();

    const totalCount = await this.prisma.task.aggregate({
      where: where,
      _count: true,
    });

    const orderBy = [
      {
        createdDate: 'desc',
      },
    ];

    const tasks: TaskEntity[] = await this.prismaRepo.findManyPagination(
      this.prisma.task,
      where,
      skip,
      take,
      orderBy,
    );
    const sortedTask = tasks.map((tk) => {
      if (tk.tasksHistory && tk.tasksHistory.length) {
        const sortedTh = tk.tasksHistory.sort(
          (a, b) =>
            Number(new Date(b.createdDate)) - Number(new Date(a.createdDate)),
        );
        tk.tasksHistory = sortedTh;
      }
      return tk;
    });
    return {
      total: totalCount._count,
      tasks: sortedTask,
    };
  }

  async getOverdueTask(farmId: string): Promise<TaskEntity[]> {
    const currentDate = new Date();

    return await this.findMany(
      this.queryBuild.FindBuilder().Where({
        farmId: farmId,
        dueDate: {
          lte: currentDate,
        },
        status: {
          in: [TaskStatus.OPEN, TaskStatus.IN_REVIEW, TaskStatus.IN_PROGRESS],
        },
      }),
    );
  }

  async updateTask(id: string, task: UpdateTaskEntity): Promise<TaskEntity> {
    return this.updateById(
      this.queryBuild.UpdateByIdBuilder().Id(id).Data(task),
    );
  }

  async updateTaskStatus(
    id: string,
    task: UpdateTaskEntity,
  ): Promise<TaskEntity> {
    return this.prismaRepo.update(this.prisma.task, { id }, task);
  }

  async deleteTask(id: string): Promise<void> {
    return this.deleteOne(this.queryBuild.DeleteOneBuilder().Where({ id }));
  }

  async getAllTaskDataForGraph(farmId: string): Promise<AnalyticsGraphDto> {
    const allTasks = await this.findMany(
      this.queryBuild
        .FindBuilder()
        .Where({ farmId: farmId })
        .OrderBy({ createdDate: 'asc' }),
    );

    if (allTasks.length === 0) {
      return {
        chartOption: {
          type: 'donut',
          isLegend: true,
        },
        timeline: {
          lastQuarter: '',
          runningMonths: [],
        },
        graphData: [],
      };
    }

    const lastCreatedDate = allTasks[allTasks.length - 1].createdDate;

    const { startDate, timeline } =
      getTimelineBasedOnRecentInstance(lastCreatedDate);

    const filteredTasks = allTasks.filter(
      (task) =>
        task.createdDate >= startDate && task.createdDate <= lastCreatedDate,
    );

    const taskStatusCount: Record<string, number> = {};
    filteredTasks.forEach((task) => {
      taskStatusCount[task.status] = (taskStatusCount[task.status] || 0) + 1;
    });

    const formattedResults = Object.keys(taskStatusCount).map((status) => ({
      name: status,
      total: taskStatusCount[status],
    }));

    return {
      chartOption: {
        type: 'donut',
        isLegend: true,
      },
      timeline: timeline,
      graphData: formattedResults,
    };
  }

  async getTaskCount(id: string): Promise<{ taskCount: number }> {
    let where = {};
    if (id.startsWith('fm')) {
      where = {
        farmId: id,
      };
    } else if (id.startsWith('pl')) {
      where = {
        polyhouseId: id,
      };
    }

    where = { organisationId: this.context.getOrganisationId(), ...where };

    const totalCount = await this.prisma.task.aggregate({
      where,
      _count: true,
    });

    return {
      taskCount: totalCount._count,
    };
  }

  async getOpenStatusTasks(): Promise<TaskEntity[]> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    const where = {
      status: 'OPEN',
      isWhatsAppMsgSent: true,
      createdDate: {
        lte: twentyFourHoursAgo,
      },
    };
    return this.findMany(this.queryBuild.FindBuilder().Where(where));
  }

  async getTaskByWorkFlowId(workFlowId: string): Promise<TaskEntity[]> {
    return this.findMany(this.queryBuild.FindBuilder().Where({ workFlowId }));
  }
}
