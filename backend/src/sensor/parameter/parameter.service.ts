import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import * as AWS from 'aws-sdk';
import {
  CreateParameterDto,
  UpdateParameterDto,
  CommandToSend,
} from '@sensor/dto/parameter.dto';
import {
  IotCommandLogEntity,
  Packet,
  ParameterEntity,
} from '@sensor/entity/parameter.entity';
import { ParameterRepository } from '@sensor/repo/parameter.repository';
import { DeviceDto } from '@farm/dto/farm.dto';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import {
  COMMAND_ACK_RECEIVED,
  DEVICE_STATUS_UP,
} from '@shared/utils/event.constant';
import { CommandContext } from '@sensor/parameter/commands/command.context';
import {
  QueuedState,
  SentState,
  SwitchState,
} from '@sensor/parameter/commands/command.states';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class ParameterService {
  private readonly logger = new LoggerService(ParameterService.name);

  constructor(
    private parameterRepo: ParameterRepository,
    private configService: ConfigurationService,
  ) {}

  async findAll(sensorId: string): Promise<ParameterEntity[]> {
    return this.parameterRepo.findAll(sensorId);
  }

  async create(
    parameter: CreateParameterDto,
    sensorId: string,
  ): Promise<ParameterEntity> {
    return this.parameterRepo.create(sensorId, parameter);
  }

  async update(
    parameter: UpdateParameterDto,
    parameterId: string,
    sensorId: string,
  ): Promise<ParameterEntity> {
    return this.parameterRepo.update(parameter, parameterId, sensorId);
  }

  async deleteSchedule(
    parameterId: string,
    sensorId: string,
    scheduleId: string,
  ): Promise<void> {
    this.parameterRepo.deleteSchedule(parameterId, sensorId, scheduleId);
  }

  async updateParameter(commandEntity: IotCommandLogEntity, device: DeviceDto) {
    // const tmp = {
    //   packetId: 'ed1aa7e6-4968-4bb9-a61e-ffbd7a4fb2ff',
    //   timestamp: 1668099531750,
    //   organisation: {
    //     id: 'or5c4b170e',
    //   },
    //   device: {
    //     id: 'dvfa398532',
    //   },
    //   farm: {
    //     id: 'fma5a3555d',
    //   },
    //   sensor: {
    //     id: 'sne7c9b103',
    //   },
    //   zone: {
    //     id: 'znc020fba0',
    //   },
    //   commands: [
    //     {
    //       commandId: '65167468ff283d7984f76c5f',
    //       type: 'COMMAND',
    //       timestamp: 1668099531750,
    //       sensorId: 'sne7c9b103',
    //       parameterId: 'PMPH1A2B3C1',
    //       dataType: 'object', // For PH - dataType - “object”
    //       value: {
    //         desired: 6.4,
    //         cycle: 'up', // up/down,
    //       },
    //     },
    //   ],
    // };
    // if (commandEntity.schedule) {
    //   await this.parameterRepo.update(
    //     {
    //       scheduleCount: commandEntity.schedule.id,
    //       // schedule: commandEntity.schedule,
    //     },
    //     commandEntity.parameterId,
    //     commandEntity.sensorId,
    //   );
    // }

    await this.parameterRepo.UpdateSchedule(
      commandEntity.sensorId,
      commandEntity.parameterId,
      commandEntity.schedule,
    );

    const commandContext = new CommandContext(
      new QueuedState(this.parameterRepo, commandEntity, device, this),
    );

    commandContext.execute();
  }

  async sendIoTCommand(command: CommandToSend): Promise<void> {
    const endPoint = this.configService.iot().endPoint;
    //const topic = this.configService.iot().topic;
    AWS.config.update({ region: 'ap-south-1' });
    const iotData = new AWS.IotData({
      endpoint: endPoint,
    });
    const params = {
      topic: this.configService.iot().topic,
      payload: JSON.stringify(command),
    };

    iotData
      .publish(params)
      .promise()
      .then(() => {
        this.logger.Log(`Command sent successfully ${JSON.stringify(command)}`);
      })
      .catch((error) => {
        this.logger.Error(`command send failed ${error.stack}`);
      });
  }

  @OnEvent(DEVICE_STATUS_UP)
  async handleDeviceStatusUp(packet: Packet) {
    const commandEntity = await this.parameterRepo.findQueuedCommand(
      packet.device.id,
    );

    commandEntity.map((entity) => {
      const commandContext = new CommandContext(
        new SentState(this.parameterRepo, entity, this),
      );

      commandContext.execute();
    });
  }

  @OnEvent(COMMAND_ACK_RECEIVED)
  async commandAckProcessor(packet: Packet) {
    this.logger.Log(`command ack received ${JSON.stringify(packet)}`);
    const commandContext = new CommandContext(
      new SwitchState(this.parameterRepo, packet),
    );
    commandContext.execute();
  }

  async findCurrentParameterValue(
    sensorId: string,
    parameterId: string,
  ): Promise<void> {
    return this.parameterRepo.findCurrentParameterValue(sensorId, parameterId);
  }

  async getCommandLogs(
    sensorId: string,
    parameterId: string,
  ): Promise<IotCommandLogEntity[]> {
    return this.parameterRepo.getCommandLogs(sensorId, parameterId);
  }
}
