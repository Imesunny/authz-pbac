import { CreatewhatsAppMessageDto } from '@channel/whatsapp/dto/whats-app.dto';
import { whatsAppMessageEntity } from '@channel/whatsapp/entity/whtas-app-messege.entity';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaService } from '@database/prisma.service';
import { FarmEntity } from '@farm/entity/farm.entity';
import { Injectable } from '@nestjs/common';
import {
  TaskEntity,
  TasksHistoryEntity,
  UpdateTaskEntity,
} from '@tasks/entity/task.entity';
import { UserEntity } from '@user/entity/user.entity';
import { BaseRepository } from '@shared/repo/base.repo';
import { PrismaQueryExecute } from '@shared/database/prisma.query.execute';
import { QueryBuilder } from '@shared/database/prisma.query';

@Injectable()
export class WhatsappRepo extends BaseRepository<whatsAppMessageEntity> {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
    public prismaQuery: PrismaQueryExecute,
    private queryBuild: QueryBuilder,
  ) {
    super(prismaQuery, prisma.whatsAppMessage);
  }

  async getFarmData(farmId: string): Promise<string> {
    const farm: FarmEntity = await this.prismaRepo.findUnique(
      this.prisma.farm,
      { farmId },
      { name: true },
    );

    return farm.name;
  }

  async getUserData(userId: string): Promise<UserEntity> {
    const user: UserEntity = await this.prismaRepo.findUnique(
      this.prisma.user,
      { userId },
    );

    return user;
  }

  async createWhatsAppMessege(
    // update: UpdatewhatsAppMessageDto,
    create: CreatewhatsAppMessageDto,
    //phone: string,
  ) {
    // return this.prismaRepo.upsert(
    //   this.prisma.whatsAppMessage,
    //   { phone },
    //   update,
    //   create,
    // );

    return this.prismaRepo.insertOne(this.prisma.whatsAppMessage, create);
  }
  async updateWhatsAppMessageId(
    localMessageId: string,
    whatsappMessageId: string,
  ) {
    const message: whatsAppMessageEntity = await this.findOne(
      this.queryBuild.FindOneBuilder().Where({ messegeId: localMessageId }),
    );
    const update = {
      messegeId: whatsappMessageId,
      phone: message?.phone,
      userId: message?.userId,
      taskId: message?.taskId,
      createdDate: message?.createdDate,
    };
    return this.updateById(
      this.queryBuild.UpdateByIdBuilder().Id(message.id).Data(update),
    );
  }

  async getWhatsAppMessege(where: {
    phone?: string;
    messegeId?: string;
  }): Promise<whatsAppMessageEntity> {
    if (where.messegeId) {
      return this.prismaRepo.findUnique(this.prisma.whatsAppMessage, where);
    }
    const msgEntity: whatsAppMessageEntity[] = await this.prismaRepo.findMany(
      this.prisma.whatsAppMessage,
      where,
    );

    return msgEntity.reduce((latest, current) => {
      return new Date(latest.createdDate) > new Date(current.createdDate)
        ? latest
        : current;
    });
  }

  async createTaskHistory(
    ts: TasksHistoryEntity,
    status: string | boolean = false,
  ): Promise<string> {
    if (status) {
      this.prismaRepo.update(
        this.prisma.task,
        { id: ts.taskId },
        { status: status, tasksHistory: { push: ts } },
      );
    } else {
      this.prismaRepo.update(
        this.prisma.task,
        { id: ts.taskId },
        { tasksHistory: { push: ts } },
      );
    }

    return ts.tasksHistoryId;
  }

  async updateTask(
    task: UpdateTaskEntity,
    taskId: string,
  ): Promise<TaskEntity> {
    return this.prismaRepo.update(this.prisma.task, { id: taskId }, task);
  }
}
