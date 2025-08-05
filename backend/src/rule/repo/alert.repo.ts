import { Injectable } from '@nestjs/common';
import { QueryBuilder } from '@shared/database/prisma.query';
import { PrismaQueryExecute } from '@shared/database/prisma.query.execute';
import { PrismaRepository } from '@shared/database/prisma.repository';
import { PrismaService } from '@shared/database/prisma.service';
import { BaseRepository } from '@shared/repo/base.repo';
import {
  AlertEntity,
  CreateAlertEntity,
  UpdateAlertEntity,
} from 'rule/entity/alert.enitity';

@Injectable()
export class AlertRepo extends BaseRepository<AlertEntity> {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
    public query: PrismaQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, prisma.alert);
  }

  async insertAlert(data: CreateAlertEntity): Promise<AlertEntity> {
    return this.prismaRepo.insertOne(this.prisma.alert, data);
  }

  async findAlerts(
    farmId: string,
    skip: number,
    take: number,
    unreadFisrt: boolean,
  ): Promise<{
    total: number;
    alerts: AlertEntity[];
  }> {
    const totalCount = await this.prisma.alert.aggregate({
      where: { farmId },
      _count: true,
    });
    const orderBy: any = [
      {
        createdDate: 'desc',
      },
    ];
    if (unreadFisrt) {
      orderBy.unshift({ seen: 'asc' });
    }
    const alerts: AlertEntity[] = await this.prismaRepo.findManyPagination(
      this.prisma.alert,
      { farmId },
      skip,
      take,
      orderBy,
    );
    return { total: totalCount._count, alerts: alerts };
  }
  async findLatestAlert(where: Record<string, string>): Promise<AlertEntity[]> {
    return this.prismaRepo.findMostRecent(this.prisma.alert, where, {
      createdDate: 'desc',
    });
  }

  async updateAlertById(
    id: string,
    data: UpdateAlertEntity,
  ): Promise<AlertEntity> {
    return this.updateById(
      this.queryBuild.UpdateByIdBuilder().Id(id).Data(data),
    );
  }
}
