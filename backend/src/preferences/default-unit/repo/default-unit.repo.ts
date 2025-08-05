import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DefaultUnitEntity } from '../entity/default-unit.entity';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { CreateDefaultUnitDto } from '../dto/default-unit.dto';

@Injectable()
export class DefaultUnitRepo extends BaseRepositoryV2<DefaultUnitEntity> {
  constructor(
    @InjectModel('DefaultUnit')
    public readonly defaultUnitModel: Model<DefaultUnitEntity>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, defaultUnitModel);
  }

  async findAll(): Promise<DefaultUnitEntity[]> {
    return this.findMany<DefaultUnitEntity>(
      this.queryBuild.findBuilder().withTenant(false).build(),
    );
  }

  async create(createDto: CreateDefaultUnitDto): Promise<DefaultUnitEntity> {
    return this.createOne<DefaultUnitEntity>(
      this.queryBuild.createBuilder().data(createDto).build(),
    );
  }

  async findByParameterId(parameterId: string): Promise<DefaultUnitEntity> {
    return this.findOne<DefaultUnitEntity>(
      this.queryBuild
        .findOneBuilder()
        .where({ parameterId })
        .withTenant(false)
        .build(),
    );
  }
}
