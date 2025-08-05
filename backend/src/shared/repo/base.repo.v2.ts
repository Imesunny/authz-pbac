/* eslint-disable @typescript-eslint/no-unused-vars */

import {
  CreateManyQueryBuild,
  CreateOneQueryBuild,
} from '@shared/mongoose/mongoose.create.builder';
import { DeleteOneBuild } from '@shared/mongoose/mongoose.delete.builder';
import {
  FindOneQueryBuild,
  FindQueryBuild,
} from '@shared/mongoose/mongoose.find.builder';

import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import {
  UpdateByIdBuild,
  UpdateOneBuild,
} from '@shared/mongoose/mongoose.update.builder';

export abstract class BaseRepositoryV2<T> {
  protected constructor(
    protected readonly query: MongooseQueryExecute,
    private readonly model: any,
  ) {}

  async findOne<T>(opts: FindOneQueryBuild): Promise<T> {
    return this.query.findOne(this.model, opts);
  }

  async findMany<T>(findOptions: FindQueryBuild): Promise<T[]> {
    return this.query.find(this.model, findOptions);
  }

  async createOne<T>(createOptions: CreateOneQueryBuild): Promise<T> {
    return this.query.createOne(this.model, createOptions);
  }

  async createMany<T>(createOptions: CreateManyQueryBuild): Promise<T[]> {
    return this.query.createMany(this.model, createOptions);
  }

  async deleteOne<T>(deleteOptions: DeleteOneBuild): Promise<T> {
    return this.query.deleteOne(this.model, deleteOptions);
  }

  async deleteMany<T>(deleteOptions: DeleteOneBuild): Promise<T[]> {
    return this.query.deleteMany(this.model, deleteOptions);
  }

  async updateOne<T>(updateOptions: UpdateOneBuild): Promise<T> {
    return this.query.updateOne<T>(this.model, updateOptions);
  }

  async updateById<T>(updateByIdOptions: UpdateByIdBuild): Promise<T> {
    return this.query.updateById(this.model, updateByIdOptions);
  }
}
