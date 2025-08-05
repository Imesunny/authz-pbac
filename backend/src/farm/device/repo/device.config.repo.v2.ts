import {
  DeviceConfiguration,
  DeviceConfigurationDocument,
  DeviceConfigurationWithControls,
} from '@farm/entity/device.config.entity.v2';
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { handleMongooseError } from '@shared/mongoose/mongoose.error.handler';
import { QueryBuilder } from '@shared/mongoose/mongoose.query';
import { MongooseQueryExecute } from '@shared/mongoose/mongoose.query.execute';
import { BaseRepositoryV2 } from '@shared/repo/base.repo.v2';
import { Model } from 'mongoose';

@Injectable()
export class DeviceConfigurationRepository extends BaseRepositoryV2<DeviceConfigurationDocument> {
  constructor(
    @InjectModel(DeviceConfiguration.name)
    private readonly deviceConfigModel: Model<DeviceConfiguration>,
    public query: MongooseQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, deviceConfigModel);
  }

  async createConfig(
    data: DeviceConfiguration,
  ): Promise<DeviceConfigurationWithControls> {
    Logger.log('data for config save entity', JSON.stringify(data));

    try {
      return (
        await this.deviceConfigModel.create(data)
      ).toJSON<DeviceConfigurationWithControls>();
    } catch (error) {
      handleMongooseError(error);
    }
  }

  async getConfigByDeviceId(
    deviceId: string,
  ): Promise<DeviceConfigurationWithControls> {
    return this.findOne<DeviceConfigurationWithControls>(
      this.queryBuild
        .findOneBuilder()
        .where({ deviceId })
        .withTenant(false)
        .populate([
          {
            path: 'gpios.$*.control',
            model: 'Control',
            populate: {
              path: 'workflow',
              model: 'DeviceWorkflow',
            },
          },
        ])
        .build(),
    );
  }

  async updateConfigByDeviceId(
    deviceId: string,
    updateData: DeviceConfiguration,
  ): Promise<DeviceConfigurationWithControls> {
    return this.updateOne<DeviceConfigurationWithControls>(
      this.queryBuild
        .updateOneBuilder()
        .where({ deviceId })
        .data(updateData)
        .populate([
          {
            path: 'gpios.$*.control',
            model: 'Control',
          },
        ])
        .withTenant(false)
        .build(),
    );
  }
  async deleteConfig(
    deviceId: string,
  ): Promise<DeviceConfigurationDocument | null> {
    return this.deviceConfigModel.findOneAndDelete({ deviceId }).exec();
  }
}
