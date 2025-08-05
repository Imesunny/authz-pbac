import { CreateChannelDto, UpdateChannelDto } from 'rule/dto/channel.dto';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { generateUniqueId } from '@shared/utils/utils';
import { ChannelEntity } from 'rule/entity/channel.entity';

export class ChannelMapper {
  static toCreateChannel(
    channel: CreateChannelDto,
    user: ReqUser,
    farmId: string,
  ) {
    return {
      ...channel,
      channelId: generateUniqueId('ch'),
      farmId: farmId,
      organisationId: user.organisationId,
      createdBy: user.idUser,
      updatedBy: user.idUser,
      createdDate: new Date(),
      updatedDate: new Date(),
    };
  }

  static toChannelResponse(channel: ChannelEntity) {
    return {
      ...channel,
    };
  }

  static toUpdateChannelDto(channel: UpdateChannelDto, userId: string) {
    return {
      ...channel,
      updatedBy: userId,
      updatedDate: new Date(),
    };
  }
}
