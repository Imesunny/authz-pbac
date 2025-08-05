import { Injectable } from '@nestjs/common';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import {
  AlertConfigEntity,
  CreateAlertConfigEntity,
  CreateNotificationLogsEntity,
  NotificationLogsEntity,
  UpdateAlertRuleEntity,
} from 'rule/entity/alert.rule.entity';
import { InstanceEntity } from '@workflow/entity/instance.entity';
import { BaseRepository } from '@shared/repo/base.repo';
import { PrismaQueryExecute } from '@shared/database/prisma.query.execute';
import { QueryBuilder } from '@shared/database/prisma.query';

export class WhereCondition {
  type?: string;
  entityId: string;
  organisationId: string;
  farmId?: string;
}

@Injectable()
export class AlertRuleRepo extends BaseRepository<AlertConfigEntity> {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
    public query: PrismaQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, prisma.alertConfig);
  }

  async getAlertConfig(where: WhereCondition): Promise<AlertConfigEntity[]> {
    return this.prismaRepo.findByCondition(this.prisma.alertConfig, where);
  }
  async getAllAlertConfig(): Promise<AlertConfigEntity[]> {
    return this.findMany(this.queryBuild.FindBuilder().WithTenant(false));
  }

  async getAlertConfigById(alertConfigId: string): Promise<AlertConfigEntity> {
    return this.findOne(
      this.queryBuild.FindOneBuilder().Where({ id: alertConfigId }),
    );
  }
  async insertAlertConfig(
    rule: CreateAlertConfigEntity,
  ): Promise<AlertConfigEntity> {
    return this.prismaRepo.insertOne(this.prisma.alertConfig, rule);
  }

  async getLifeCycles(): Promise<InstanceEntity[]> {
    return this.prismaRepo.findMany(this.prisma.workflowInstance);
  }

  async getWorkflowInstance(
    workflowInstanceId: string,
  ): Promise<InstanceEntity> {
    return this.prismaRepo.findUnique(this.prisma.workflowInstance, {
      workflowInstanceId,
    });
  }

  async getLifeCycleRules(): Promise<AlertConfigEntity[]> {
    return this.prismaRepo.findMany(this.prisma.alertConfig, {
      type: 'lifeCycleStartRule',
    });
  }

  async getFarmAlertRules(resourceId: string): Promise<AlertConfigEntity[]> {
    return this.prismaRepo.findByCondition(this.prisma.alertConfig, {
      farmId: resourceId,
    });
  }

  async updatetAlertRule(
    ruleId: string,
    rule: UpdateAlertRuleEntity,
  ): Promise<AlertConfigEntity> {
    return this.prismaRepo.update(
      this.prisma.alertConfig,
      { id: ruleId },
      rule,
    );
  }

  async deleteAlertConfig(alertConfigId: string): Promise<AlertConfigEntity> {
    return this.prismaRepo.deleteOne(this.prisma.alertConfig, {
      id: alertConfigId,
    });
  }

  async clearNotificationLogs(ruleId: string): Promise<void> {
    await this.prismaRepo.deleteMany(this.prisma.notificationLogs, { ruleId });
  }

  async addNotificationLogs(
    notification: CreateNotificationLogsEntity,
  ): Promise<NotificationLogsEntity> {
    return this.prismaRepo.insertOne(
      this.prisma.notificationLogs,
      notification,
    );
  }

  async getNotificationLogs(
    entityId: string,
  ): Promise<NotificationLogsEntity[]> {
    return this.prismaRepo.findMany(this.prisma.notificationLogs, { entityId });
  }
}
