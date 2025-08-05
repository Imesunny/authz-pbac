import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Patch,
  HttpCode,
  HttpStatus,
  Param,
  Delete,
} from '@nestjs/common';
import { ParameterService } from '@sensor/parameter/parameter.service';
import {
  CreateParameterDto,
  UpdateParameterDto,
  ParameterDto,
} from '@sensor/dto/parameter.dto';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { ParameterMapper } from '@sensor/mapper/parameter.mapper';
import { ParameterEntity } from '@sensor/entity/parameter.entity';
import { ParameterValidationRule } from '@sensor/validators/parameter.control.rule';
import { ParameterRepository } from '@sensor/repo/parameter.repository';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { IotCommandLogEntity } from '@sensor/entity/parameter.entity';

@Controller('sensors')
export class ParameterController {
  constructor(
    private readonly parameterService: ParameterService,
    private readonly parameterRepo: ParameterRepository,
  ) {}

  @Get(':sensorId/parameters')
  @HttpCode(HttpStatus.OK)
  async getAllSensorParameter(
    @Param('sensorId') sensorId: string,
  ): Promise<ParameterEntity[]> {
    return this.parameterService.findAll(sensorId);
  }

  @Get(':sensorId/parameters/:parameterId')
  @HttpCode(HttpStatus.OK)
  async getCurrentParameterValue(
    @Param('sensorId') sensorId: string,
    @Param('parameterId') parameterId: string,
  ): Promise<void> {
    return this.parameterService.findCurrentParameterValue(
      sensorId,
      parameterId,
    );
  }

  @Post(':sensorId/parameters')
  @HttpCode(HttpStatus.CREATED)
  async addSensorParameter(
    @Param('sensorId') sensorId: string,
    @Body() parameter: CreateParameterDto,
  ): Promise<ParameterEntity> {
    return this.parameterService.create(parameter, sensorId);
  }

  @Put(':sensorId/parameters/:parameterId')
  @HttpCode(HttpStatus.OK)
  async updateSensorParameter(
    @Param('parameterId') parameterId: string,
    @Param('sensorId') sensorId: string,
    @Body() parameter: UpdateParameterDto,
  ): Promise<ParameterEntity> {
    return this.parameterService.update(parameter, parameterId, sensorId);
  }

  @Patch(':sensorId/parameters/:parameterId')
  @HttpCode(HttpStatus.OK)
  async updateParameter(
    @Param('parameterId') parameterId: string,
    @Param('sensorId') sensorId: string,
    @Body() control: ParameterDto,
    @CurrentUser() currentUser: ReqUser,
  ) {
    const parameter = await this.parameterRepo.findParameter(
      sensorId,
      parameterId,
    );

    ParameterValidationRule.validate(parameter, control);

    const device = await this.parameterRepo.getDevice(sensorId);

    // const device = {
    //   deviceId: 'dv62566c96',
    //   status: 'up',
    //   lastPingPacketReceived: new Date(),
    // };

    const iotCommandLogEntity = ParameterMapper.toIotComandLogEntity(
      sensorId,
      currentUser.organisationId,
      //'+917070970050',
      device.farmId,
      device.device.deviceId,
      parameterId,
      control,
      parameter.zoneId,
      parameter.writeDataType,
      parameter.isSchedule,
    );

    return this.parameterService.updateParameter(
      iotCommandLogEntity,
      device.device,
    );
  }

  @Delete(':sensorId/parameters/:parameterId/schedule/:scheduleId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteSchedule(
    @Param('parameterId') parameterId: string,
    @Param('sensorId') sensorId: string,
    @Param('scheduleId') scheduleId: string,
  ): Promise<void> {
    return this.parameterService.deleteSchedule(
      parameterId,
      sensorId,
      scheduleId,
    );
  }

  @Get(':sensorId/parameters/:parameterId/command-logs')
  @HttpCode(HttpStatus.OK)
  async getIotCommandLogs(
    @Param('sensorId') sensorId: string,
    @Param('parameterId') parameterId: string,
  ): Promise<IotCommandLogEntity[]> {
    return this.parameterService.getCommandLogs(sensorId, parameterId);
  }
}
