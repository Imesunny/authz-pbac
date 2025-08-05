import { Module, forwardRef } from '@nestjs/common';
import { SensorController } from '@sensor/sensor.controller';
import { ParameterController } from '@sensor/parameter/parameter.controller';
import { SensorDataController } from '@sensor/sensor-data/sensor-data.controller';
import { CacheModule } from '@nestjs/cache-manager';
import { AlertModule } from 'rule/alert-config.module';
import { FarmModule } from '@farm/farm.module';
import { SensorService } from '@sensor/sensor.service';
import { SensorRepository } from './repo/sensor.repo';
import { SensorMapper } from './mapper/sensor.mapper';
import { ParameterRepository } from './repo/parameter.repository';
import { ParameterService } from './parameter/parameter.service';
import { SensorDataService } from './sensor-data/sensor-data.service';
import { SensorDataRepository } from './repo/sensor-data.repo';
import { PingPacketProcessor } from './ping.packet.processor';
import { DeviceService } from '@farm/device/device.service';
import { JsonParserContext } from './sensor-data/parsers/json.parser.context';
import { DeviceV1Parser } from './sensor-data/parsers/device.v1.parser';
import { DeviceV2Parser } from './sensor-data/parsers/device.v2.parser';
import { DosingPayloadParser } from './sensor-data/parsers/dosing.parser/dosing.context.parser';
import { DoseParamPayloadParser } from './sensor-data/parsers/dosing.parser/heartbeat.payload.parser';
import { DoseAlarmPayloadParser } from './sensor-data/parsers/dosing.parser/alarm.payload.parser';
import { DoseSettingsPayloadParser } from './sensor-data/parsers/dosing.parser/settings.payload.parser';
import { DoseBootPayloadParser } from './sensor-data/parsers/dosing.parser/boot.payload.parser';
import { PreferencesModule } from 'preferences/preferences.module';
import { UniversalUnitConverter } from '@shared/utils/universal-unit-converter';

@Module({
  imports: [
    CacheModule.register(),
    forwardRef(() => AlertModule),
    forwardRef(() => FarmModule),
    PreferencesModule,
  ],
  controllers: [SensorController, ParameterController, SensorDataController],
  providers: [
    SensorService,
    SensorRepository,
    SensorMapper,
    ParameterRepository,
    ParameterService,
    SensorDataService,
    SensorDataRepository,
    PingPacketProcessor,
    DeviceService,
    JsonParserContext,
    DeviceV1Parser,
    DeviceV2Parser,
    DosingPayloadParser,
    DoseParamPayloadParser,
    DoseAlarmPayloadParser,
    DoseSettingsPayloadParser,
    DoseBootPayloadParser,
    UniversalUnitConverter,
  ],
  exports: [
    SensorService,
    SensorRepository,
    SensorMapper,
    ParameterRepository,
    ParameterService,
    SensorDataService,
    SensorDataRepository,
    DosingPayloadParser,
    DoseParamPayloadParser,
    DoseAlarmPayloadParser,
    DoseSettingsPayloadParser,
    DoseBootPayloadParser,
  ],
})
export class SensorModule {}
