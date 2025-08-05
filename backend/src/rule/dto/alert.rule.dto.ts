import {
  IsString,
  IsObject,
  IsNotEmptyObject,
  IsOptional,
  ValidateNested,
  IsArray,
  ArrayNotEmpty,
  //IsEnum,
  IsNumber,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsNotBlank } from '@shared/utils/custom.validation.decorator';

export enum NotificationChannel {
  SLACK = 'SLACK',
  WHATSAPP = 'WHATSAPP',
  SMS = 'SMS',
  EMAIL = 'EMAIL',
}

export class Rules {
  @IsString()
  @IsNotBlank()
  fact: string;

  @IsString()
  @IsNotBlank()
  operator: string;

  value: string | number;

  params?: any;
}

export class RuleEventPramsDto {
  @IsString()
  @IsNotBlank()
  message: string;
}

export class RuleEventDto {
  @IsString()
  @IsNotBlank()
  type: string;

  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => RuleEventPramsDto)
  params: RuleEventPramsDto;
}

export class ConditionDTO {
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => Rules)
  any?: Rules[];

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => Rules)
  all?: Rules[];

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => Rules)
  not?: Rules;
}

export class CreateAlertConfigDto {
  @IsString()
  @IsNotBlank()
  name: string;

  // @IsString()
  // description: string;

  // @IsString()
  // @IsNotBlank()
  // resourceId: string;

  @IsString()
  @IsNotBlank()
  farmId: string;

  @IsString()
  @IsOptional()
  organisationId: string;

  @IsString()
  @IsNotBlank()
  polyhouseId: string;

  @IsArray()
  @ArrayNotEmpty()
  channels: string[];

  isActive: boolean;

  @IsNumber()
  periodicity: number;

  @IsEnum(['MINUTES', 'HOURS', 'DAYS'])
  periodicityUnit: string;

  // @IsObject()
  // @IsNotEmptyObject()
  // @ValidateNested()
  // @Type(() => ConditionDTO)
  conditions: { [key: string]: any };

  @IsString()
  @IsOptional()
  type?: string;

  @IsArray()
  @ArrayNotEmpty()
  subscribers: string[];
}

export class AlertRuleResponseDto {
  alertConfigId: string;
  name: string;
  periodicity: number;
  periodicityUnit: string;
  polyhouseId: string;
  channels: string[];
  farmId: string;
  organisationId: string;
  isActive: boolean;
  conditions: ConditionDTO;
  type: string;
  subscribers: string[];
  createdBy: string;
  updatedBy: string;
  createdDate: Date;
  updatedDate: Date;
  lastNotificationSent: Date;
}

export class UpdateAlertConfigDto {
  @IsOptional()
  @IsString()
  @IsNotBlank()
  name: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  resourceId: string;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  polyhouseId: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  channels: string[];

  @IsOptional()
  @IsNumber()
  periodicity: number;

  @IsOptional()
  @IsEnum(['MINUTES', 'HOURS', 'DAYS'])
  periodicityUnit: string;

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => ConditionDTO)
  conditions: ConditionDTO;

  @IsOptional()
  @IsString()
  @IsNotBlank()
  type: string;

  @IsOptional()
  isActive: boolean;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  subscribers: string[];

  // @IsOptional()
  // @IsObject()
  // @IsNotEmptyObject()
  // @ValidateNested()
  // @Type(() => RuleEventDto)
  // event: RuleEventDto;
}

export class CreateNotificationLogDto {
  @IsString()
  @IsNotBlank()
  organisationId: string;

  @IsString()
  @IsNotBlank()
  farmId: string;

  @IsString()
  @IsNotBlank()
  ruleId: string;

  @IsString()
  @IsNotBlank()
  entityId: string;

  @IsString()
  @IsNotBlank()
  message: string;

  @IsString()
  @IsNotBlank()
  currentValue: string;
}

export class NotificationLogResponseDto {
  id: string;
  organisationId: string;
  farmId: string;
  ruleId: string;
  message: string;
  facts: any;
  createdDate: Date;
}
