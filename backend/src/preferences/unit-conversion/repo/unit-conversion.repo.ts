import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import { UnitConversionEntity } from '../entity/unit-conversion.entity';
import { CreateUnitConversionDto } from '../dto/unit-conversion.dto';

@Injectable()
export class UnitConversionRepo extends BaseRepositoryV2<UnitConversionEntity> {
  constructor(
    @InjectModel('UnitConversion')
    public readonly unitConversionModel: Model<UnitConversionEntity>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, unitConversionModel);
  }

  async create(
    conversion: CreateUnitConversionDto,
  ): Promise<UnitConversionEntity> {
    return this.createOne<UnitConversionEntity>(
      this.queryBuild.createBuilder().data(conversion).build(),
    );
  }

  async findAll(): Promise<UnitConversionEntity[]> {
    return this.findMany<UnitConversionEntity>(
      this.queryBuild.findBuilder().withTenant(false).build(),
    );
  }

  async findOneUnitConversion(
    id: string,
  ): Promise<UnitConversionEntity | null> {
    return this.findOne<UnitConversionEntity>(
      this.queryBuild
        .findOneBuilder()
        .where({ _id: id })
        .withTenant(false)
        .build(),
    );
  }

  async update(
    id: string,
    conversion: Partial<UnitConversionEntity>,
  ): Promise<UnitConversionEntity | null> {
    return this.updateById<UnitConversionEntity>(
      this.queryBuild
        .updateByIdBuilder()
        .id(id)
        .data(conversion)
        .withTenant(false)
        .build(),
    );
  }

  async delete(id: string): Promise<void> {
    await this.deleteOne(
      this.queryBuild
        .deleteOneBuilder()
        .where({ _id: id })
        .withTenant(false)
        .build(),
    );
  }

  async findByFromTo(
    from: string,
    to: string,
  ): Promise<UnitConversionEntity | null> {
    return this.findOne<UnitConversionEntity>(
      this.queryBuild
        .findOneBuilder()
        .where({ from, to })
        .withTenant(false)
        .build(),
    );
  }

  async findAllByFromUnit(from: string): Promise<UnitConversionEntity[]> {
    return this.findMany<UnitConversionEntity>(
      this.queryBuild.findBuilder().where({ from }).withTenant(false).build(),
    );
  }
}
