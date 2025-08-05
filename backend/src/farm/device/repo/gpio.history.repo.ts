import { GPIOHistory } from '@farm/entity/gpio.history';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import { Model } from 'mongoose';

@Injectable()
export class GPIOHistoryRepository extends BaseRepositoryV2<GPIOHistory> {
  constructor(
    @InjectModel(GPIOHistory.name)
    public readonly gpioHistoryModel: Model<GPIOHistory>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, gpioHistoryModel);
  }

  async createGPIOHistory(data: GPIOHistory): Promise<GPIOHistory> {
    return this.createOne<GPIOHistory>(
      this.queryBuild.createBuilder().data(data).build(),
    );
  }

  async getGPIOHistory(filter: Record<string, string>): Promise<GPIOHistory[]> {
    return this.findMany<GPIOHistory>(
      this.queryBuild.findBuilder().where(filter).build(),
    );
  }
}
