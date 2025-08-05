import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose'; // Uncomment this import
import { Model, Types } from 'mongoose';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import {
  PreferenceDocument,
  PreferenceEntity,
} from '../entity/preference.entity';
import { CreatePreferenceDto } from '../dto/preferences.dto';

@Injectable()
export class PreferenceRepo extends BaseRepositoryV2<PreferenceEntity> {
  constructor(
    @InjectModel('Preference')
    public readonly preferenceModel: Model<PreferenceEntity>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, preferenceModel);
  }

  async create(preference: CreatePreferenceDto): Promise<PreferenceDocument> {
    return this.createOne<PreferenceDocument>(
      this.queryBuild.createBuilder().data(preference).build(),
    );
  }

  async findAll(organisationId: string): Promise<PreferenceDocument[]> {
    return this.findMany<PreferenceDocument>(
      this.queryBuild
        .findBuilder()
        .where({ organisationId })
        .withTenant(false)
        .build(),
    );
  }

  async findOnePreference(
    criteria: string | { parameterId: string; organisationId: string },
  ): Promise<PreferenceDocument> {
    const query = this.queryBuild.findOneBuilder().withTenant(false);

    if (typeof criteria === 'string') {
      if (!Types.ObjectId.isValid(criteria)) {
        throw new BadRequestException('Invalid preference ID format');
      }
      query.where({ _id: criteria });
    } else {
      query.where(criteria);
    }

    return this.findOne(query.build());
  }

  async update(
    id: string,
    preference: Partial<PreferenceEntity>,
  ): Promise<PreferenceDocument> {
    return this.updateById<PreferenceDocument>(
      this.queryBuild
        .updateByIdBuilder()
        .id(id)
        .data(preference)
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
}
