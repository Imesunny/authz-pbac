import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  DownlinkCommandQueueItem,
  CommandState,
} from '../entity/command.queueItem.entity';
import {
  CreateQueueItemDTO,
  UpdateQueueItemDTO,
} from '../dto/command.queueItem.dto';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';

@Injectable()
export class ChirpStackQueueRepository extends BaseRepositoryV2<DownlinkCommandQueueItem> {
  constructor(
    @InjectModel(DownlinkCommandQueueItem.name)
    public readonly queueItemModel: Model<DownlinkCommandQueueItem>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, queueItemModel);
  }

  async create(
    queueItem: CreateQueueItemDTO,
  ): Promise<DownlinkCommandQueueItem> {
    return this.createOne<DownlinkCommandQueueItem>(
      this.queryBuild.createBuilder().data(queueItem).build(),
    );
  }

  async findById(id: string): Promise<DownlinkCommandQueueItem | null> {
    return this.findOne<DownlinkCommandQueueItem>(
      this.queryBuild
        .findOneBuilder()
        .where({ _id: id })
        .withTenant(false)
        .build(),
    );
  }

  async findByDeDuplicationId(
    deduplicationId: string,
  ): Promise<DownlinkCommandQueueItem | null> {
    return this.findOne<DownlinkCommandQueueItem>(
      this.queryBuild
        .findOneBuilder()
        .where({ deduplicationId })
        .withTenant(false)
        .build(),
    );
  }

  async findByQueueItemId(
    queueItemId: string,
  ): Promise<DownlinkCommandQueueItem | null> {
    return this.findOne<DownlinkCommandQueueItem>(
      this.queryBuild
        .findOneBuilder()
        .where({ queueItemId })
        .withTenant(false)
        .build(),
    );
  }

  async updateQueueItem(
    queueItemId: string,
    update: UpdateQueueItemDTO,
  ): Promise<DownlinkCommandQueueItem | null> {
    return this.updateOne<DownlinkCommandQueueItem>(
      this.queryBuild
        .updateOneBuilder()
        .where({ queueItemId })
        .data(update)
        .withTenant(false)
        .build(),
    );
  }

  async updateQueueItemById(
    id: string,
    update: UpdateQueueItemDTO,
  ): Promise<DownlinkCommandQueueItem | null> {
    return this.updateOne<DownlinkCommandQueueItem>(
      this.queryBuild
        .updateOneBuilder()
        .where({ _id: id })
        .data(update)
        .withTenant(false)
        .build(),
    );
  }

  async updateByDevEUI(devEUI: string, update: UpdateQueueItemDTO) {
    return this.updateOne<DownlinkCommandQueueItem>(
      this.queryBuild
        .updateOneBuilder()
        .where({ devEUI: devEUI })
        .data(update)
        .withTenant(false)
        .build(),
    );
  }

  async findDeviceLatestQueueItem(
    devEUI: string,
  ): Promise<DownlinkCommandQueueItem> {
    return this.findOne<DownlinkCommandQueueItem>(
      this.queryBuild
        .findOneBuilder()
        .OrderBy({ createdAt: -1 })
        .where({ devEUI, state: CommandState.SENT_TO_DEVICE })
        .withTenant(false)
        .build(),
    );
  }

  // async findAll(): Promise<DownlinkCommandQueueItem[]> {
  //   return await this.queueModel.find().exec();
  // }

  // async findByState(state: CommandState): Promise<DownlinkCommandQueueItem[]> {
  //   return await this.queueModel.find({ state }).exec();
  // }
  async deleteById(id: string): Promise<DownlinkCommandQueueItem> {
    return this.deleteOne(
      this.queryBuild
        .deleteOneBuilder()
        .where({ _id: id })
        .withTenant(false)
        .build(),
    );
  }

  async deleteByDevEUI(deviEUI: string): Promise<DownlinkCommandQueueItem> {
    return this.deleteOne(
      this.queryBuild
        .deleteOneBuilder()
        .where({ devEUI: deviEUI })
        .withTenant(false)
        .build(),
    );
  }
  async deleteManyByDevEUI(devEUI: string): Promise<void> {
    await this.deleteMany(
      this.queryBuild
        .deleteManyBuilder()
        .where({ devEUI: devEUI })
        .withTenant(false)
        .build(),
    );
  }

  // async deleteMany(queueItemIds: string[]): Promise<boolean> {
  //   const result = await this.queueModel
  //     .deleteMany({ queueItemId: { $in: queueItemIds } })
  //     .exec();
  //   return result.deletedCount > 0;
  // }
}
