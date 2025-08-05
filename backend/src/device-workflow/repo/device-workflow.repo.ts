import { InjectModel } from '@nestjs/mongoose';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import { CreateDeviceWorkflowDto } from 'device-workflow/dto/device-workflow.dto';
import {
  DeviceWorkflow,
  DeviceWorkflowDocument,
} from 'device-workflow/entity/device-workflow.entity';
import { Model } from 'mongoose';

export class DeviceWorkflowRepository extends BaseRepositoryV2<DeviceWorkflow> {
  constructor(
    @InjectModel(DeviceWorkflow.name)
    public readonly deviceConfigModel: Model<DeviceWorkflow>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, deviceConfigModel);
  }

  async create(
    data: CreateDeviceWorkflowDto & { farmId: string; orgId: string },
  ): Promise<DeviceWorkflowDocument> {
    return this.createOne<DeviceWorkflowDocument>(
      this.queryBuild.createBuilder().data(data).build(),
    );
  }

  async findById(id: string): Promise<DeviceWorkflowDocument | null> {
    return this.findOne<DeviceWorkflowDocument>(
      this.queryBuild
        .findOneBuilder()
        .where({ _id: id })
        .withTenant(false)
        .build(),
    );
  }

  async update(
    id: string,
    data: Partial<DeviceWorkflow>,
  ): Promise<DeviceWorkflowDocument | null> {
    return this.updateById<DeviceWorkflowDocument>(
      this.queryBuild
        .updateByIdBuilder()
        .id(id)
        .data(data)
        .withTenant(false)
        .build(),
    );
  }

  async findByMainControlId(
    mainControlId: string,
    farmId: string,
  ): Promise<DeviceWorkflowDocument | null> {
    return this.findOne<DeviceWorkflowDocument>(
      this.queryBuild
        .findOneBuilder()
        .where({
          mainControlId,
          farmId,
        })
        .build()
        .withTenant(false),
    );
  }

  // async getAutomationSequenceById(id: string): Promise<DeviceWorkflowDocument> {
  //   return this.findOne<DeviceWorkflowDocument>(
  //     this.queryBuild
  //       .findOneBuilder()
  //       .where({ _id: id })
  //       .withTenant(false)
  //       .build(),
  //   );
  // }

  async getDeviceWorkflowsByFarmId(
    farmId: string,
  ): Promise<DeviceWorkflowDocument[]> {
    return this.findMany<DeviceWorkflowDocument>(
      this.queryBuild.findBuilder().where({ farmId }).withTenant(false).build(),
    );
  }
}
