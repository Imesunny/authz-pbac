import { Injectable } from '@nestjs/common';
import { ChannelRepo } from 'rule/repo/channel.repo';
import {
  CreateChannelEntity,
  UpdateChannelEntity,
  ChannelEntity,
} from 'rule/entity/channel.entity';

@Injectable()
export class ChannelService {
  constructor(private readonly channelRepo: ChannelRepo) {}

  async addChannel(channel: CreateChannelEntity): Promise<ChannelEntity> {
    return this.channelRepo.addChannel(channel);
  }

  async updateChannel(
    channel: UpdateChannelEntity,
    channelId: string,
  ): Promise<ChannelEntity> {
    return this.channelRepo.updateChannel(channel, channelId);
  }

  async getChannels(farmId: string): Promise<ChannelEntity[]> {
    return this.channelRepo.getChannels(farmId);
  }

  async getChannel(channelId: string): Promise<ChannelEntity> {
    return this.channelRepo.getChannel(channelId);
  }
}
