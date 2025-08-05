import {
  IsString,
  IsNotEmpty,
  ValidateNested,
  IsArray,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateRelayDTO {
  @IsString()
  @IsNotEmpty()
  relayAddress: string;

  @IsString()
  @IsNotEmpty()
  value: string;

  @IsString()
  @IsNotEmpty()
  label: string;
}

export class CreateDosingDTO {
  @IsString()
  @IsNotEmpty()
  sensor: string;

  @IsString()
  @IsNotEmpty()
  timing: string;

  @IsString()
  @IsNotEmpty()
  interval: string;

  @IsString()
  @IsNotEmpty()
  value: string;

  @IsString()
  @IsNotEmpty()
  max: string;

  @IsString()
  @IsNotEmpty()
  min: string;
}

export class AddDeviceConfigDTO {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRelayDTO)
  relays: CreateRelayDTO[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDosingDTO)
  dosing: CreateDosingDTO[];
}

export class DeviceConfigDTO {
  deviceConfigId: string;
  deviceId: string;
  relays: RelayDTO[];
  dosing: DosingDTO[];
}

export class RelayDTO {
  relayId: string;
  relayAddress: string;
  value: string;
  label: string;
  deviceConfigId: string;
}

export class DosingDTO {
  dosingId: string;
  sensor: string;
  timing: string;
  interval: string;
  value: string;
  max: string;
  min: string;
  deviceConfigId: string;
}

export class UpdateRelayDTO {
  value: string;
  label: string;
}

export class UpdateDosingDTO {
  timing: string;
  interval: string;
  value: string;
  max: string;
  min: string;
}
