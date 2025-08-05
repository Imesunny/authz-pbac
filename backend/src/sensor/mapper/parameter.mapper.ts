import { v4 as uuidv4 } from 'uuid';
import {
  CommandToSend,
  ParameterDto,
  ParameterDataType,
} from '@sensor/dto/parameter.dto';
import {
  IotCommandLogEntity,
  CommandStatus,
  //Schedule,
  //CommandStatusLog,
} from '@sensor/entity/parameter.entity';
import { SensorEntity } from '@sensor/entity/sensor.entity';
import { ParameterByIdProvider } from '@shared/utils/parameter.map';

export class ParameterMapper {
  static toParameterResponse(entity: SensorEntity) {
    const response = {
      ...entity,
    };

    return response;
  }

  static toCommandToSend(iotCommand: IotCommandLogEntity): CommandToSend {
    if (iotCommand.schedule) {
      return {
        packetId: uuidv4(),
        timestamp: Date.now(),
        organisation: {
          id: iotCommand.organisationId,
        },
        device: {
          id: iotCommand.deviceId,
        },
        farm: {
          id: iotCommand.farmId,
        },
        zone: {
          id: iotCommand.zoneId,
        },
        sensor: {
          id: iotCommand.sensorId,
        },
        commands: [
          {
            commandId: iotCommand.id as string,
            type: 'COMMAND_SCHEDULE',
            timestamp: Date.now(),
            sensorId: iotCommand.sensorId,
            parameterId: iotCommand.parameterId,
            schedule: {
              id: String(iotCommand.schedule.id),
              startTime: iotCommand.schedule.startTime,
              stopTime: iotCommand.schedule.stopTime,
            },
          },
        ],
      };
    }

    if (iotCommand.command) {
      const obj = ParameterByIdProvider.getEntry(iotCommand.parameterId);
      if (obj) {
        return {
          packetId: uuidv4(),
          timestamp: Date.now(),
          organisation: {
            id: iotCommand.organisationId,
          },
          device: {
            id: iotCommand.deviceId,
          },
          farm: {
            id: iotCommand.farmId,
          },
          zone: {
            id: iotCommand.zoneId,
          },
          sensor: {
            id: iotCommand.sensorId,
          },
          commands: [
            {
              commandId: iotCommand.id as string,
              type: 'COMMAND',
              timestamp: Date.now(),
              sensorId: iotCommand.sensorId,
              parameterId: iotCommand.parameterId,
              dataType: obj?.dataType as ParameterDataType,
              value: iotCommand.command.value,
              // value: iotCommand.command.value,
              //schedule: iotCommand.command.schedule,
            },
          ],
        };
      }
      return {
        packetId: uuidv4(),
        timestamp: Date.now(),
        organisation: {
          id: iotCommand.organisationId,
        },
        device: {
          id: iotCommand.deviceId,
        },
        farm: {
          id: iotCommand.farmId,
        },
        zone: {
          id: iotCommand.zoneId,
        },
        sensor: {
          id: iotCommand.sensorId,
        },
        commands: [
          {
            commandId: iotCommand.id as string,
            type: 'COMMAND',
            timestamp: Date.now(),
            sensorId: iotCommand.sensorId,
            parameterId: iotCommand.parameterId,
            dataType: iotCommand.command.dataType,
            value: iotCommand.command.value,
            // value: iotCommand.command.value,
            //schedule: iotCommand.command.schedule,
          },
        ],
      };
    }

    return new CommandToSend();
    // if (iotCommand.parameterId === PH_PARAMETERID) {
    //   return {
    //     packetId: uuidv4(),
    //     timestamp: Date.now(),
    //     organisation: {
    //       id: iotCommand.organisationId,
    //     },
    //     device: {
    //       id: iotCommand.deviceId,
    //     },
    //     farm: {
    //       id: iotCommand.farmId,
    //     },
    //     zone: {
    //       id: iotCommand.zoneId,
    //     },
    //     sensor: {
    //       id: iotCommand.sensorId,
    //     },
    //     commands: [
    //       {
    //         commandId: iotCommand.id as string,
    //         type: 'COMMAND',
    //         timestamp: Date.now(),
    //         sensorId: iotCommand.sensorId,
    //         parameterId: iotCommand.parameterId,
    //         dataType: ParameterDataType.Object,
    //         value: iotCommand.command.value,
    //         // value: iotCommand.command.value,
    //         //schedule: iotCommand.command.schedule,
    //       },
    //     ],
    //   };
    // } else {
    //   return {
    //     packetId: uuidv4(),
    //     timestamp: Date.now(),
    //     organisation: {
    //       id: iotCommand.organisationId,
    //     },
    //     device: {
    //       id: iotCommand.deviceId,
    //     },
    //     farm: {
    //       id: iotCommand.farmId,
    //     },
    //     zone: {
    //       id: iotCommand.zoneId,
    //     },
    //     sensor: {
    //       id: iotCommand.sensorId,
    //     },
    //     commands: [
    //       {
    //         commandId: iotCommand.id as string,
    //         type: 'COMMAND',
    //         timestamp: Date.now(),
    //         sensorId: iotCommand.sensorId,
    //         parameterId: iotCommand.parameterId,
    //         dataType: ParameterDataType.Integer,
    //         value: iotCommand.command.value,
    //         // value: iotCommand.command.value,
    //         //schedule: iotCommand.command.schedule,
    //       },
    //     ],
    //   };
    // }
  }

  static toIotComandLogEntity(
    sensorId: string,
    organisationId: string,
    farmId: string,
    deviceId: string,
    parameterId: string,
    control: ParameterDto,
    zoneId: string,
    dataType: ParameterDataType,
    isSchedule: boolean,
  ): IotCommandLogEntity {
    if (isSchedule) {
      return {
        organisationId,
        deviceId,
        sensorId,
        farmId,
        parameterId,
        zoneId: zoneId,
        createdBy: deviceId,
        status: CommandStatus.QUEUED,
        schedule: {
          id: control.schedule.id,
          startTime: control.schedule.startTime,
          stopTime: control.schedule.stopTime,
        },
        commandStatusLogs: [
          {
            status: CommandStatus.QUEUED,
            date: new Date(),
          },
        ],
        createdDate: new Date(),
      };
    }

    return {
      organisationId,
      deviceId,
      sensorId,
      farmId,
      parameterId,
      zoneId: zoneId,
      createdBy: deviceId,
      status: CommandStatus.QUEUED,
      command: {
        dataType: dataType,
        value: control.value,
      },
      commandStatusLogs: [
        {
          status: CommandStatus.QUEUED,
          date: new Date(),
        },
      ],
      createdDate: new Date(),
    };
  }

  // static toUpdateIotComandLog(status: string, log: CommandStatusLog) {
  //   return {
  //     status,
  //     updatedDate: new Date(),
  //   };
  // }
}
