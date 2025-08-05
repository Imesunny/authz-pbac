import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import { CreateAuditLogDto } from 'audit-log/dto/create-audit-log.dto';
import { AuditLog, AuditLogDocument } from 'audit-log/entity/audit-log.entity';
import { Model } from 'mongoose';

@Injectable()
export class AuditLogRepository extends BaseRepositoryV2<AuditLog> {
  constructor(
    @InjectModel(AuditLog.name)
    public readonly deviceConfigModel: Model<AuditLog>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, deviceConfigModel);
  }

  async create(dto: CreateAuditLogDto): Promise<AuditLogDocument> {
    return this.createOne<AuditLogDocument>(
      this.queryBuild.createBuilder().data(dto).build(),
    );
  }

  async findAll(): Promise<AuditLog[]> {
    return this.findMany<AuditLogDocument>(
      this.queryBuild.findBuilder().withTenant(false).build(),
    );
  }

  async findById(id: string): Promise<AuditLog | null> {
    return this.findOne<AuditLogDocument>(
      this.queryBuild
        .findOneBuilder()
        .where({ _id: id })
        .withTenant(false)
        .build(),
    );
  }

  async findByEntityId(entityId: string): Promise<AuditLog[]> {
    return this.findMany<AuditLogDocument>(
      this.queryBuild
        .findBuilder()
        .where({ entityId })
        .OrderBy({ performedAt: -1 })
        .withTenant(false)
        .build(),
    );
  }
}
