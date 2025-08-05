import { CommandContext } from '@sensor/parameter/commands/command.context';
import { ParameterRepository } from '@sensor/repo/parameter.repository';
import { CommandToSend } from '@sensor/dto/parameter.dto';
import {
  IotCommandLogEntity,
  CommandStatus,
  Packet,
  CommandStatusLog,
} from '@sensor/entity/parameter.entity';
import { DeviceDto } from '@farm/dto/farm.dto';
import { DeviceHealth } from '@sensor/dto/parameter.dto';
import { ParameterService } from '@sensor/parameter/parameter.service';
import { ParameterMapper } from '@sensor/mapper/parameter.mapper';

export interface CommandState {
  handle(context: CommandContext): Promise<void>;
}

export class QueuedState implements CommandState {
  constructor(
    private repo: ParameterRepository,
    private commandEntity: IotCommandLogEntity,
    private device: DeviceDto,
    private parameterService: ParameterService,
  ) {}

  async handle(context: CommandContext): Promise<void> {
    const entity = await this.repo.insertCommand(this.commandEntity);
    if (this.device.status === DeviceHealth.Up) {
      context.setState(new SentState(this.repo, entity, this.parameterService));
      context.execute();
    }
  }
}

export class SentState implements CommandState {
  constructor(
    private repo: ParameterRepository,
    private commandEntity: IotCommandLogEntity,
    private parmeterService: ParameterService,
  ) {}

  async handle(): Promise<void> {
    const command: CommandToSend = ParameterMapper.toCommandToSend(
      this.commandEntity,
    );

    this.parmeterService.sendIoTCommand(command);

    const log: CommandStatusLog = {
      status: CommandStatus.SENT,
      date: new Date(),
    };

    this.repo.updateIotCommand(log, this.commandEntity.id as string);
  }
}

export class SwitchState implements CommandState {
  constructor(private repo: ParameterRepository, private packet: Packet) {}

  async handle(context: CommandContext): Promise<void> {
    this.packet.events.map((event) => {
      const status = event.commandAck.status;
      switch (status) {
        case CommandStatus.DELIVERED:
          context.setState(
            new DeliveredState(
              this.repo,
              this.packet,
              event.commandAck.commandId,
            ),
          );
          context.execute();
          break;

        case CommandStatus.EXECUTED:
          context.setState(
            new ExcutedState(
              this.repo,
              this.packet,
              event.commandAck.commandId,
            ),
          );
          context.execute();
          break;

        case CommandStatus.ERROR_ON_DEVICE:
          context.setState(
            new ErrorOnDeviceState(
              this.repo,
              this.packet,
              event.commandAck.commandId,
            ),
          );
          context.execute();
          break;
        case CommandStatus.ERROR_ON_SERVER:
          context.setState(
            new ErrorOnServerState(
              this.repo,
              this.packet,
              event.commandAck.commandId,
            ),
          );
          context.execute();
          break;

        default:
          break;
      }
    });
  }
}

export class DeliveredState implements CommandState {
  constructor(
    private repo: ParameterRepository,
    private packet: Packet,
    private commandId: string,
  ) {}

  async handle(): Promise<void> {
    const log = {
      status: CommandStatus.DELIVERED,
      date: new Date(),
      packet: this.packet,
    };
    this.repo.updateIotCommand(log, this.commandId);
  }
}

export class ErrorOnDeviceState implements CommandState {
  constructor(
    private repo: ParameterRepository,
    private packet: Packet,
    private commandId: string,
  ) {}

  async handle(): Promise<void> {
    const log = {
      status: CommandStatus.ERROR_ON_DEVICE,
      date: new Date(),
      packet: this.packet,
    };

    this.repo.updateIotCommand(log, this.commandId);
  }
}

export class ErrorOnServerState implements CommandState {
  constructor(
    private repo: ParameterRepository,
    private packet: Packet,
    private commandId: string,
  ) {}

  async handle(): Promise<void> {
    const log = {
      status: CommandStatus.ERROR_ON_SERVER,
      date: new Date(),
      packet: this.packet,
    };

    this.repo.updateIotCommand(log, this.commandId);
  }
}

export class ExcutedState implements CommandState {
  constructor(
    private repo: ParameterRepository,
    private packet: Packet,
    private commandId: string,
  ) {}

  async handle(): Promise<void> {
    const log = {
      status: CommandStatus.EXECUTED,
      date: new Date(),
      packet: this.packet,
    };

    this.repo.updateIotCommand(log, this.commandId);
  }
}
