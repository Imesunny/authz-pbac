import { Injectable } from '@nestjs/common';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import {
  ChannelEntity,
  CreateChannelEntity,
  UpdateChannelEntity,
} from 'rule/entity/channel.entity';

@Injectable()
export class ChannelRepo {
  constructor(
    private prisma: PrismaService,
    private prismaRepo: PrismaRepository,
  ) {}

  async addChannel(channel: CreateChannelEntity): Promise<ChannelEntity> {
    return this.prismaRepo.insertOne(this.prisma.channel, channel);
  }

  async updateChannel(
    channel: UpdateChannelEntity,
    channelId: string,
  ): Promise<ChannelEntity> {
    return this.prismaRepo.update(this.prisma.channel, { channelId }, channel);
  }

  async getChannels(farmId: string): Promise<ChannelEntity[]> {
    return this.prismaRepo.findMany(this.prisma.channel, { farmId });
  }

  async getChannel(channelId: string): Promise<ChannelEntity> {
    return this.prismaRepo.findUnique(this.prisma.channel, { channelId });
  }
}
