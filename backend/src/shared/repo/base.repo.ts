import { PrismaQueryExecute } from '@database/prisma.query.execute';
import {
  FindOneQueryBuild,
  FindQueryBuild,
} from '@database/prisma.find.builder';
import {
  CreateManyQueryBuild,
  CreateOneQueryBuild,
} from '@database/prisma.create.builder';
import { DeleteOneBuild } from '@database/prisma.delete.builder';
import {
  UpdateByIdBuild,
  UpdateOneBuild,
} from '@database/prisma.update.builder';
import { AggregateBuild } from '@database/prisma.aggregate.builder';

export abstract class BaseRepository<T> {
  protected constructor(
    protected readonly query: PrismaQueryExecute,
    private readonly model: any,
  ) {}

  async findOne(opts: FindOneQueryBuild): Promise<T> {
    return this.query.findOne(this.model, opts);
  }

  async findMany(findOptions: FindQueryBuild): Promise<T[]> {
    return this.query.find(this.model, findOptions);
  }

  async createOne(createOptions: CreateOneQueryBuild): Promise<T> {
    return this.query.createOne(this.model, createOptions);
  }

  async createMany(createOptions: CreateManyQueryBuild): Promise<T> {
    return this.query.createMany(this.model, createOptions);
  }

  async deleteOne(deleteOptions: DeleteOneBuild): Promise<void> {
    return this.query.deleteOne(this.model, deleteOptions);
  }

  async updateOne(updateOptions: UpdateOneBuild): Promise<T> {
    return this.query.updateOne(this.model, updateOptions);
  }

  async aggregate(options: AggregateBuild): Promise<any[]> {
    return this.query.aggregate(this.model, options);
  }

  async updateById(updateByIdOptions: UpdateByIdBuild): Promise<T> {
    return this.query.updateById(this.model, updateByIdOptions);
  }
}
