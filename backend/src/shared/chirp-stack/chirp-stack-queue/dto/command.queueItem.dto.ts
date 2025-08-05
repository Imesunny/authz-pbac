import { IsEnum, IsString, IsNotEmpty } from 'class-validator';
import { CommandState } from '../entity/command.queueItem.entity';

export class CreateQueueItemDTO {
  @IsString()
  @IsNotEmpty()
  queueItemId: string;

  devEUI: string;

  @IsEnum(CommandState)
  state?: CommandState;

  metadata?: Record<string, any>;
}

export class UpdateQueueItemDTO {
  @IsEnum(CommandState)
  state?: CommandState;

  deduplicationId?: string;
}

export class QueueItemResponseDTO {
  queueItemId: string;
  state: CommandState;
  createdAt?: Date;
  updatedAt?: Date;
}
