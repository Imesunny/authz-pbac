import {
  Controller,
  Body,
  Get,
  Put,
  Post,
  HttpCode,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { ChannelService } from 'rule/channel/channel.service';
import {
  ChannelResponseDto,
  CreateChannelDto,
  UpdateChannelDto,
} from 'rule/dto/channel.dto';
import { ChannelMapper } from 'rule/mapper/channel.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';

@Controller('channels')
export class ChannelController {
  constructor(private readonly channelService: ChannelService) {}

  @Post(':farmId')
  @HttpCode(HttpStatus.CREATED)
  async addChannel(
    @Body() channel: CreateChannelDto,
    @CurrentUser() currentUser: ReqUser,
    @Param('farmId') farmId: string,
  ): Promise<ChannelResponseDto> {
    const channelEntity = await this.channelService.addChannel(
      ChannelMapper.toCreateChannel(channel, currentUser, farmId),
    );

    return ChannelMapper.toChannelResponse(channelEntity);
  }

  @Get(':farmId')
  @HttpCode(HttpStatus.OK)
  async getChannels(
    @Param('farmId') farmId: string,
  ): Promise<ChannelResponseDto[]> {
    const channels = await this.channelService.getChannels(farmId);

    return channels.map((ch) => ChannelMapper.toChannelResponse(ch));
  }

  @Put(':channelId')
  @HttpCode(HttpStatus.OK)
  async updateChannel(
    @Param('channelId') channelId: string,
    @Body() reqBody: UpdateChannelDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<ChannelResponseDto> {
    const channel = await this.channelService.updateChannel(
      ChannelMapper.toUpdateChannelDto(reqBody, currentUser.idUser),
      channelId,
    );

    return ChannelMapper.toChannelResponse(channel);
  }
}
