import { Injectable } from '@nestjs/common';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { TasksHistoryEntity, TaskEntity } from '@tasks/entity/task.entity';

@Injectable()
export class TaskHistoryRepo {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
  ) {}

  async create(
    taskHistory: TasksHistoryEntity,
    taskId: string,
    status: string | boolean = false,
  ): Promise<TasksHistoryEntity> {
    let task: TaskEntity;

    if (status) {
      task = await this.prismaRepo.update(
        this.prisma.task,
        { id: taskId },
        { status: status, tasksHistory: { push: taskHistory } },
      );
    } else {
      task = await this.prismaRepo.update(
        this.prisma.task,
        { id: taskId },
        { tasksHistory: { push: taskHistory } },
      );
    }

    return task.tasksHistory.find(
      (obj: TasksHistoryEntity) =>
        taskHistory.tasksHistoryId === obj.tasksHistoryId,
    ) as TasksHistoryEntity;
  }

  async updateMediaName(
    taskId: string,
    tasksHistoryId: string,
    name: string,
  ): Promise<void> {
    const type = name?.split('.')[1];
    if (
      type === 'jpeg' ||
      type === 'jpg' ||
      type === 'png' ||
      type === 'heic'
    ) {
      return this.prismaRepo.update(
        this.prisma.task,
        { id: taskId },
        {
          tasksHistory: {
            updateMany: {
              where: { tasksHistoryId },
              data: { images: { push: name } },
            },
          },
        },
      );
    }
    return this.prismaRepo.update(
      this.prisma.task,
      { id: taskId },
      {
        tasksHistory: {
          updateMany: {
            where: { tasksHistoryId },
            data: { video: { push: name } },
          },
        },
      },
    );
  }
}
