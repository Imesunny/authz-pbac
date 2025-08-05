import { RequestContext } from '@shared/context/context.request';
import {
  FindOneQueryBuild,
  FindQueryBuild,
} from '@database/prisma.find.builder';
import { Injectable } from '@nestjs/common';
import {
  CreateManyQueryBuild,
  CreateOneQueryBuild,
} from '@database/prisma.create.builder';
import { DeleteOneBuild } from '@database/prisma.delete.builder';
import {
  UpdateByIdBuild,
  UpdateOneBuild,
} from '@database/prisma.update.builder';
import {
  InternalServerHTTPException,
  NotFoundHTTPException,
} from '@error/error';
import { AggregateBuild } from '@database/prisma.aggregate.builder';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class PrismaQueryExecute {
  private readonly logger = new LoggerService(PrismaQueryExecute.name);
  constructor(private readonly context: RequestContext) {}

  public async find<T>(schema: any, options: FindQueryBuild): Promise<T[]> {
    const organisationId = this.context.getOrganisationId();
    if (options.withTenant) {
      options.findOpt.where = {
        organisationId: organisationId,
        ...options.findOpt.where,
      };
    }

    this.logger.Log('find query: ', options.findOpt);

    return schema.findMany(options.findOpt);
  }

  public async findOne<T>(schema: any, opts: FindOneQueryBuild): Promise<T> {
    const query: Record<string, any> = {};

    if (opts.findUniqueOpt.where) {
      query['where'] = opts.findUniqueOpt.where;
    }

    if (opts.findUniqueOpt.include) {
      query['include'] = opts.findUniqueOpt.include;
    }

    if (opts.withTenant) {
      query['where'] = {
        organisationId: this.context.getOrganisationId(),
        ...query['where'],
      };
    }

    this.logger.Log('find one query: ', query);

    return schema.findFirst(query);
  }

  public async createOne<T>(
    schema: any,
    opts: CreateOneQueryBuild,
  ): Promise<T> {
    this.logger.Log('create document: ', opts.create);
    return schema.create(opts.create);
  }

  public async createMany<T>(
    schema: any,
    opts: CreateManyQueryBuild,
  ): Promise<T> {
    console.log({ opts });
    return schema.createMany({ data: opts.GetData() });
  }

  public async deleteOne<T>(schema: any, opts: DeleteOneBuild): Promise<T> {
    if (opts.withTenant) {
      opts.deleteOpts.where = {
        ...opts.deleteOpts.where,
        organisationId: this.context.getOrganisationId(),
      };
    }

    if (Object.keys(opts.deleteOpts.where).length === 0) {
      this.logger.Error("delete filter can't be empty");

      throw InternalServerHTTPException();
    }

    this.logger.Log('delete one query: ', opts.deleteOpts);

    return schema.deleteMany(opts.deleteOpts);
  }

  public async updateOne<T>(
    schema: any,
    opts: UpdateOneBuild,
  ): Promise<any | T> {
    if (Object.keys(opts.updateOpts.where).length === 0) {
      this.logger.Error("update filter can't be empty");

      throw InternalServerHTTPException();
    }

    const existence = {
      where: { ...opts.updateOpts.where },
    };

    if (opts.withTenant) {
      existence.where = {
        organisationId: this.context.getOrganisationId(),
        ...existence.where,
      };
    }

    this.logger.Log('update query: ', opts.updateOpts);

    return schema.updateMany(opts.updateOpts);
  }

  public async updateById<T>(schema: any, opts: UpdateByIdBuild): Promise<T> {
    if (Object.keys(opts.updateOpts.where).length === 0) {
      this.logger.Error("update filter can't be empty");

      throw InternalServerHTTPException();
    }

    if (opts.withTenant) {
      const existence = {
        organisationId: this.context.getOrganisationId(),
        ...opts.updateOpts.where,
      };

      const data = await schema.findFirst({ where: existence });
      if (!data) {
        this.logger.Error('record not found for update: ', existence);

        throw NotFoundHTTPException('record not found for update');
      }
    }

    this.logger.Log('update query: ', opts.updateOpts);

    return schema.update(opts.updateOpts);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async aggregate<T>(schema: any, opts: AggregateBuild) {
    if (opts.withTenant) {
      opts.pipeline.unshift({
        $match: {
          organisationId: this.context.getOrganisationId(),
        },
      });
    }

    this.logger.Log('pipeline: ', JSON.stringify(opts.pipeline));

    return schema.aggregateRaw({
      pipeline: opts.pipeline,
    });
  }
}
