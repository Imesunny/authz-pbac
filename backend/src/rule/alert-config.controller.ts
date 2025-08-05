import {
  Controller,
  Body,
  Get,
  Post,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { AlertConfigService } from 'rule/alert-config.service';
import {
  CreateAlertConfigDto,
  AlertRuleResponseDto,
  UpdateAlertConfigDto,
  NotificationLogResponseDto,
} from 'rule/dto/alert.rule.dto';
import { AlertRuleMapper } from 'rule/mapper/alert.rule.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';

@Controller('alert-configs')
export class AlertConfigController {
  constructor(private readonly alertService: AlertConfigService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addAlertConfig(
    @Body() alertRule: CreateAlertConfigDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<AlertRuleResponseDto> {
    const alertEntity = await this.alertService.addAlertConfig(
      AlertRuleMapper.toCreateAlertConfig(
        alertRule,
        currentUser.idUser,
        currentUser.organisationId,
      ),
    );
    return AlertRuleMapper.toAlertRuleResponse(alertEntity);
  }

  @Get(':resourceId')
  @HttpCode(HttpStatus.OK)
  async getAllAlertRuleOfFarm(
    @Param('resourceId') resourceId: string,
  ): Promise<AlertRuleResponseDto[]> {
    const rules = await this.alertService.getAllAlertRuleOfFarm(resourceId);

    return rules.map((rule) => AlertRuleMapper.toAlertRuleResponse(rule));
  }

  @Put(':ruleId')
  @HttpCode(HttpStatus.OK)
  async updateAlertRule(
    @Param('ruleId') ruleId: string,
    @Body() reqBody: UpdateAlertConfigDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<AlertRuleResponseDto> {
    const rule = await this.alertService.UpdateAlertRule(
      ruleId,
      AlertRuleMapper.toUpdateAlertRule(reqBody, currentUser),
    );

    return AlertRuleMapper.toAlertRuleResponse(rule);
  }

  @Delete('notification-logs/:ruleId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteNotificationLogs(@Param('ruleId') ruleId: string): Promise<void> {
    this.alertService.clearNotificationLogs(ruleId);
  }

  @Delete(':alertConfigId')
  @HttpCode(HttpStatus.OK)
  async deleteAlertConfig(
    @Param('alertConfigId') alertConfigId: string,
  ): Promise<AlertRuleResponseDto> {
    const rule = await this.alertService.deleteAlertConfig(alertConfigId);

    return AlertRuleMapper.toAlertRuleResponse(rule);
  }

  @Get('notification-logs/:entityId')
  @HttpCode(HttpStatus.OK)
  async getNotificationLogs(
    @Param('entityId') entityId: string,
  ): Promise<NotificationLogResponseDto[]> {
    const notifications = await this.alertService.getNotificationLogs(entityId);

    return notifications.map((item) =>
      AlertRuleMapper.toNotificationLogsResponse(item),
    );
  }
}
