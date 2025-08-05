import { IsString, IsOptional, IsEnum } from 'class-validator';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';
import { NotificationChannel } from 'rule/dto/alert.rule.dto';

export class CreateChannelDto {
  @IsString()
  @IsNotBlank()
  name: string;

  @IsEnum(NotificationChannel)
  channelType: NotificationChannel;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  phone: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  email: string;

  @IsString()
  @IsNotBlank()
  description: string;
}

export class UpdateChannelDto {
  @IsOptional()
  @IsString()
  @IsNotBlank()
  name: string;

  @IsEnum(NotificationChannel)
  channelType: NotificationChannel;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  phone: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  email: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  description: string;
}

export class ChannelResponseDto {
  id: string;
  channelId: string;
  name: string;
  channelType: NotificationChannel;
  farmId: string;
  organisationId: string;
  phone: string;
  email: string;
  description: string;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}
