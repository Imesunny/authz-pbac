import { Injectable, Logger } from '@nestjs/common';
import { RequestContext } from '@shared/context/context.request';
import {
  InternalServerHTTPException,
  NotFoundHTTPException,
} from '@shared/error/error';
import {
  CreateOneQueryBuild,
  CreateManyQueryBuild,
} from './mongoose.create.builder';
import { DeleteOneBuild } from './mongoose.delete.builder';
import { FindQueryBuild, FindOneQueryBuild } from './mongoose.find.builder';
import { UpdateOneBuild, UpdateByIdBuild } from './mongoose.update.builder';
import { Model } from 'mongoose';

@Injectable()
export class MongooseQueryExecute {
  constructor(private readonly context: RequestContext) {}

  public async find<T>(
    schema: Model<T>,
    options: FindQueryBuild,
  ): Promise<T[]> {
    const filter = options.withTenantId
      ? {
          organisationId: this.context.getOrganisationId(),
          ...options.findOpt.filter,
        }
      : options.findOpt.filter;

    const query = schema.find(filter || {});

    Logger.log('find query: ', filter);
    if (options.findOpt.populate) {
      query.populate(options.findOpt.populate);
    }

    if (options.findOpt.sort) {
      query.sort(options.findOpt.sort);
    }
    const docs = await query.exec();
    return docs.map((doc) => doc.toJSON()) as T[];
  }

  public async findOne<T>(
    schema: Model<T>,
    opts: FindOneQueryBuild,
  ): Promise<T> {
    const filter = opts.withTenantId
      ? {
          organisationId: this.context.getOrganisationId(),
          ...opts.findUniqueOpt.filter,
        }
      : opts.findUniqueOpt.filter;
    Logger.log('find one query: ', filter);
    const query = schema.findOne(filter);
    // Conditionally apply population

    if (opts.findUniqueOpt.populate) {
      query.populate(opts.findUniqueOpt.populate);
    }
    // Conditionally apply sorting
    if (opts.findUniqueOpt.sort) {
      query.sort(opts.findUniqueOpt.sort);
    }

    const doc = await query.exec();

    return doc?.toJSON() as T;
  }

  public async createOne<T>(
    schema: Model<T>,
    opts: CreateOneQueryBuild,
  ): Promise<T> {
    Logger.log('create document: ', opts.create);
    const doc = await schema.create(opts.create?.data);

    if (opts.create.populate) {
      const populated = await schema
        .findById(doc._id)
        .populate(opts.create.populate)
        .exec();

      return populated?.toJSON() as T;
    }

    const result = doc.toJSON() as T;
    return result;
  }

  public async createMany<T>(
    schema: any,
    opts: CreateManyQueryBuild,
  ): Promise<T[]> {
    Logger.log('create many documents: ', opts.getData());
    const docs = await schema.insertMany(opts.getData());
    return docs.map((doc: any) => doc.toJSON()) as T[];
  }

  public async deleteOne<T>(schema: any, opts: DeleteOneBuild): Promise<T> {
    if (opts.withTenantId) {
      opts.deleteOpts.filter = {
        organisationId: this.context.getOrganisationId(),
        ...opts.deleteOpts.filter,
      };
    }

    if (
      !opts.deleteOpts.filter ||
      Object.keys(opts.deleteOpts.filter).length === 0
    ) {
      Logger.error("delete filter can't be empty");
      throw InternalServerHTTPException();
    }

    Logger.log('delete one query: ', opts.deleteOpts);
    return schema.deleteOne(opts.deleteOpts.filter);
  }

  public async deleteMany<T>(schema: any, opts: DeleteOneBuild): Promise<T[]> {
    if (opts.withTenantId) {
      opts.deleteOpts.filter = {
        organisationId: this.context.getOrganisationId(),
        ...opts.deleteOpts.filter,
      };
    }

    if (
      !opts.deleteOpts.filter ||
      Object.keys(opts.deleteOpts.filter).length === 0
    ) {
      Logger.error("delete filter can't be empty");
      throw InternalServerHTTPException();
    }

    Logger.log('delete many query: ', opts.deleteOpts);
    return schema.deleteMany(opts.deleteOpts.filter);
  }

  public async updateOne<T>(
    schema: Model<T>,
    opts: UpdateOneBuild,
  ): Promise<T> {
    if (
      !opts.updateOpts.filter ||
      Object.keys(opts.updateOpts.filter).length === 0
    ) {
      Logger.error("update filter can't be empty");
      throw InternalServerHTTPException();
    }

    if (opts.withTenantId) {
      opts.updateOpts.filter = {
        organisationId: this.context.getOrganisationId(),
        ...opts.updateOpts.filter,
      };
    }

    Logger.log('update query: ', opts.updateOpts);

    const query = schema.findOneAndUpdate(
      opts.updateOpts.filter,
      opts.updateOpts.data,
      {
        new: true,
      },
    );
    if (opts.updateOpts.populate) {
      query.populate(opts.updateOpts.populate);
    }
    const doc = await query.exec();

    if (!doc) {
      Logger.error('record not found for update: ', opts.updateOpts.filter);
      throw NotFoundHTTPException('record not found for update');
    }

    return doc.toJSON() as T;
  }

  public async updateById<T>(schema: any, opts: UpdateByIdBuild): Promise<T> {
    if (!opts.updateOpts.id) {
      Logger.error("update ID can't be empty");
      throw InternalServerHTTPException();
    }

    const filter = opts.withTenantId
      ? {
          organisationId: this.context.getOrganisationId(),
          _id: opts.updateOpts.id,
        }
      : { _id: opts.updateOpts.id };

    const data = await schema.findOne(filter);
    if (!data) {
      Logger.error('record not found for update: ', filter);
      throw NotFoundHTTPException('record not found for update');
    }

    Logger.log('update query: ', opts.updateOpts);
    return schema.findByIdAndUpdate(opts.updateOpts.id, opts.updateOpts.data, {
      new: true,
    });
  }
}
