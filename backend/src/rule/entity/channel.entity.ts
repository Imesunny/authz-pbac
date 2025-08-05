import { NotificationChannel } from 'rule/dto/alert.rule.dto';

export class ChannelEntity {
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

export class CreateChannelEntity {
  name: string;
  channelType: NotificationChannel;
  phone: string;
  email: string;
  description: string;
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
}

export class UpdateChannelEntity {
  name?: string;
  channelType?: NotificationChannel;
  phone?: string;
  email?: string;
  description?: string;
  createdBy?: string;
  updatedBy: string;
  createdDate?: Date;
  updatedDate: Date;
}
