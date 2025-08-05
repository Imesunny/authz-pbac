import { Controller, Get, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { AlertService } from './alert.service';
import { AlertDto, AlertResponseDTO } from 'rule/dto/alert.dto';
import { AlertMapper } from 'rule/mapper/alert.mapper';
import { BadRequestError, BadRequestHTTPException } from '@shared/error/error';

@Controller('alerts')
export class AlertController {
  constructor(private readonly alertService: AlertService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllAlertOfFarm(
    @Query('farmId') farmId: string,
    @Query('skip') skip: number,
    @Query('take') take: number,
    @Query('unread-first') unreadFisrt: boolean,
  ): Promise<AlertResponseDTO> {
    if (!farmId) {
      throw BadRequestHTTPException('farmId is required');
    }
    const alerts = await this.alertService.getAlertsByFarmId(
      farmId,
      skip,
      take,
      unreadFisrt,
    );

    return AlertMapper.toAlertResponseDTO(alerts);
  }
}
