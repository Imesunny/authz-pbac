import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import { Step, StepDocument } from '../entity/step.entity';
import { Model } from 'mongoose';
import { CreateStepDto } from '../dto/step.dto';

@Injectable()
export class StepRepository extends BaseRepositoryV2<Step> {
  constructor(
    @InjectModel('DeviceWorkflowStep')
    public readonly stepModel: Model<Step>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, stepModel);
  }

  async create(dto: CreateStepDto): Promise<StepDocument> {
    return this.createOne<StepDocument>(
      this.queryBuild.createBuilder().data(dto).build(),
    );
  }

  async findAll(): Promise<Step[]> {
    return this.findMany<StepDocument>(
      this.queryBuild.findBuilder().build().withTenant(false),
    );
  }

  async findById(id: string): Promise<Step | null> {
    return this.findOne<StepDocument>(
      this.queryBuild
        .findOneBuilder()
        .where({ _id: id })
        .build()
        .withTenant(false),
    );
  }

  async findByLabel(label: string): Promise<Step | null> {
    return this.findOne<StepDocument>(
      this.queryBuild
        .findOneBuilder()
        .where({ label })
        .build()
        .withTenant(false),
    );
  }

  async update(id: string, dto: CreateStepDto): Promise<Step | null> {
    return this.updateOne<StepDocument>(
      this.queryBuild
        .updateOneBuilder()
        .where({ _id: id })
        .data(dto)
        .build()
        .withTenant(false),
    );
  }

  async delete(id: string): Promise<Step | null> {
    return this.deleteOne<StepDocument>(
      this.queryBuild
        .deleteOneBuilder()
        .where({ _id: id })
        .build()
        .withTenant(false),
    );
  }

  async findByControlComponentId(
    controlComponentId: number,
  ): Promise<StepDocument | null> {
    return this.findOne<StepDocument>(
      this.queryBuild
        .findOneBuilder()
        .where({ controlComponentId })
        .build()
        .withTenant(false),
    );
  }
}
