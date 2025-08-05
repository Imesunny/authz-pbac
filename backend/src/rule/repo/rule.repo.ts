import { InjectModel } from '@nestjs/mongoose';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import { Model } from 'mongoose';
import { UpdateRuleDTO } from 'rule/dto/rule.dto';
import { Rule, RuleDocument } from 'rule/entity/rule.entity';

export class RuleRepository extends BaseRepositoryV2<Rule> {
  constructor(
    @InjectModel(Rule.name)
    public readonly ruleModel: Model<Rule>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, ruleModel);
  }

  async createRule(data: Rule): Promise<RuleDocument> {
    return this.createOne<RuleDocument>(
      this.queryBuild.createBuilder().data(data).build(),
    );
  }

  async updateRuleById(id: string, data: UpdateRuleDTO): Promise<RuleDocument> {
    return this.updateById<RuleDocument>(
      this.queryBuild
        .updateByIdBuilder()
        .id(id)
        .data(data)
        .withTenant(false)
        .build(),
    );
  }

  async getRuleById(id: string): Promise<RuleDocument> {
    return this.findOne<RuleDocument>(
      this.queryBuild.findOneBuilder().where({ _id: id }).build(),
    );
  }

  async getRulesByFarmId(farmId: string): Promise<RuleDocument[]> {
    return this.findMany<RuleDocument>(
      this.queryBuild
        .findBuilder()
        .where({ farmId })
        .OrderBy({
          createdDate: -1,
          isActive: -1,
        })
        .withTenant(false)
        .build(),
    );
  }
  async getRules(filter: Record<string, any>): Promise<RuleDocument[]> {
    return this.findMany<RuleDocument>(
      this.queryBuild.findBuilder().where(filter).withTenant(false).build(),
    );
  }

  async getDeviceDownRuleByDeviceId(deviceId: string): Promise<RuleDocument> {
    return this.findOne<RuleDocument>(
      this.queryBuild
        .findOneBuilder()
        .where({ 'actions.config.deviceId': deviceId })
        .withTenant(false)
        .build(),
    );
  }
  async getAllRules(): Promise<RuleDocument[]> {
    return this.findMany<RuleDocument>(
      this.queryBuild.findBuilder().withTenant(false).build(),
    );
  }

  async deleteRuleById(id: string): Promise<RuleDocument> {
    return this.deleteOne<RuleDocument>(
      this.queryBuild
        .deleteOneBuilder()
        .where({ _id: id })
        .withTenant(false)
        .build(),
    );
  }
}
