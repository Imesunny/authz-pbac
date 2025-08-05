import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
  IsNumber,
  ArrayMaxSize,
  Min,
  ValidationOptions,
  registerDecorator,
  ValidationArguments,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ActionType, NotificationChannel } from 'rule/const'; // Adjust the import path as necessary
import { RuleDocument } from 'rule/entity/rule.entity';
import { Action } from 'rule/entity/action.enitity';
import { NameRegex } from '@farm/dto/const';

function MaxArraySizePerKey(
  maxSize: number,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'MaxArraySizePerKey',
      target: object.constructor,
      propertyName,
      constraints: [maxSize],
      options: validationOptions,
      validator: {
        validate(value: Record<string, any[]>, args: ValidationArguments) {
          const [maxSize] = args.constraints;
          return Object.values(value).every(
            (array) => Array.isArray(array) && array.length <= maxSize,
          );
        },
        defaultMessage(args: ValidationArguments) {
          const [maxSize] = args.constraints;
          return `Each array in ${args.property} must not exceed ${maxSize} items.`;
        },
      },
    });
  };
}
export class CreateAutomationActionConfigDTO {
  @IsString()
  controlId: string;

  @IsBoolean()
  isOn: boolean;

  @IsOptional()
  @IsNumber()
  duration: number;
}

export class CreateNotificationActionConfigDTO {
  @IsArray()
  @IsEnum(NotificationChannel, { each: true })
  channels: NotificationChannel[];

  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(20, { message: 'you can have a maximum of 20 subscribers' })
  subscribers: string[];

  @IsNumber()
  @Min(600, { message: 'periodicity must be at least 600' })
  periodicity: number;
}

export class CreateActionDTO {
  @IsEnum(ActionType)
  type: ActionType;

  @IsBoolean()
  isActive: boolean;
  @ValidateNested()
  @Type((obj) => {
    switch (obj?.object.type) {
      case ActionType.AUTOMATION:
        return CreateAutomationActionConfigDTO;

      case ActionType.NOTIFICATION:
        return CreateNotificationActionConfigDTO;

      default:
        throw new Error('invalid action type');
    }
  })
  config?: CreateAutomationActionConfigDTO | CreateNotificationActionConfigDTO;
}

export class CreateRuleDTO {
  @IsString()
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  name: string;

  @IsOptional()
  @IsString()
  polyhouseId?: string;

  @MaxArraySizePerKey(10, {
    message: 'each array in conditions must not exceed 10 items.',
  })
  conditions: Record<string, JSONRuleConditionDTO[]>;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateActionDTO)
  actions: CreateActionDTO[];

  @IsBoolean()
  isActive: boolean;
}

export class AutomationActionConfigDTO {
  controlId: string;
  isOn: boolean;
  duration?: number;
}

export class NotificationActionConfigDTO {
  channels: NotificationChannel[];
  subscribers: string[];
  periodicity: number;
}

export class ActionDTO {
  type: ActionType;
  isActive: boolean;
  config?: AutomationActionConfigDTO | NotificationActionConfigDTO;
}

export class RuleDTO {
  ruleId: string;
  name: string;
  farmId?: string;
  organisationId?: string;
  polyhouseId?: string;
  conditions: Record<string, any>;
  actions: ActionDTO[];
  isActive: boolean;
}

export class UpdateRuleDTO {
  @IsOptional()
  @IsString()
  @Matches(NameRegex, {
    message: 'Name can only contain letters, numbers and spaces',
  })
  name?: string;

  @IsOptional()
  @MaxArraySizePerKey(10, {
    message: 'each array in conditions must not exceed 10 items.',
  })
  conditions?: Record<string, any>;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateActionDTO)
  actions?: CreateActionDTO[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class RuleActionEventDTO {
  rule: RuleDocument;
  action: Action;
}

export class ConditionDTO {
  @IsString()
  sensorId: string;

  @IsString()
  parameterId: string;

  @IsString()
  operator: string;

  @IsString()
  value: string;
}

export class JSONRuleConditionDTO {
  fact: string;
  operator: string;
  value: string;
  params: {
    parameterId: string;
    sensorId: string;
  };
}
