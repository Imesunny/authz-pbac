import { DeviceController } from '@farm/device/device.controller';
import { DeviceV2Service } from '@farm/device/device.v2.service';
import { QRService } from '@farm/device/qr.code.service';
import { DeviceV2Repo } from '@farm/device/repo/device.v2.repo';
import { FarmController } from '@farm/farm.controller';
import { NurseryController } from '@farm/polyhouse/nursery/nursery.controller';
import { PolyhouseController } from '@farm/polyhouse/polyhouse.controller';
import { ZoneController } from '@farm/polyhouse/zone/zone.controller';
import { ReservoirController } from '@farm/reservoir/reservoir.controller';
import { InventoryModule } from '@inventory/inventory.module';
import { CacheModule, CacheModuleAsyncOptions } from '@nestjs/cache-manager';
import { Module, forwardRef } from '@nestjs/common';
import { OrganisationModule } from '@organisation/organisation.module';
import { SensorModule } from '@sensor/sensor.module';
import { WorkflowModule } from '@workflow/workflow.module';
import { AuditLogController } from 'audit-log/audit-log.controller';
import { AuditLogService } from 'audit-log/audit-log.service';
import { AuditLogSchema } from 'audit-log/entity/audit-log.entity';
import { AuditLogRepository } from 'audit-log/repo/audit-log.repository';
import { redisStore } from 'cache-manager-redis-store';
import { DeviceWorkflowModule } from 'device-workflow/device-workflow.module';
import { AlertModule } from 'rule/alert-config.module';
import { ChirpStackService } from '../shared/chirp-stack/chirp.stack.client';
import { ControlController } from './device/control.controller';
import { ControlService } from './device/control.service';
import { DeviceConfigurationController } from './device/device.config.controller.v2';
import { DeviceConfigurationService } from './device/device.config.service.v2';
import { FarmDeviceV2Controller } from './device/device.farm.controller.v2';
import { DeviceService } from './device/device.service';
import { GPIOHistoryService } from './device/gpio.history.service';
import { ControlRepository } from './device/repo/control.repo';
import { DeviceConfigurationRepository } from './device/repo/device.config.repo.v2';
import { GPIOHistoryRepository } from './device/repo/gpio.history.repo';
import { ControlSchema } from './entity/controls.entity';
import { DeviceConfigurationSchema } from './entity/device.config.entity.v2';
import { GPIOHistorySchema } from './entity/gpio.history';
import { MongooseModule } from '@nestjs/mongoose';
import { BundleRepo } from '@farm/device/repo/device.bundle.repo';
import { DeviceV2Controller } from '@farm/device/device.v2.controller';
import { PreferencesModule } from 'preferences/preferences.module';
import { UniversalUnitConverter } from '@shared/utils/universal-unit-converter';
import { FarmService } from './farm.service';
import { NurseryService } from './polyhouse/nursery/nursery.service';
import { PolyhouseService } from './polyhouse/polyhouse.service';
import { ZoneService } from './polyhouse/zone/zone.service';
import { Deviceepository } from './repo/device.repo';
import { FarmRepo } from './repo/farm.repo';
import { NurseryRepository } from './repo/nursery.repo';
import { PolyhouseRepository } from './repo/polyhouse.repo';
import { ReservoirRepository } from './repo/reservoir.repo';
import { ZoneRepository } from './repo/zone.repo';
import { ReservoirService } from './reservoir/reservoir.service';

export const RedisOptions: CacheModuleAsyncOptions = {
  useFactory: async () => {
    try {
      const store = await redisStore({
        socket: {
          host: 'redis-10326.c212.ap-south-1-1.ec2.cloud.redislabs.com',
          port: 10326,
          connectTimeout: 5000,
        },
        password: 'mAYazPECR7KbqdHpB7cTfXDJsiClrHML',
        ttl: 0,
      });
      return {
        store: () => store,
      };
    } catch (error) {
      throw error;
    }
  },
};

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'DeviceConfiguration', schema: DeviceConfigurationSchema },
      { name: 'Control', schema: ControlSchema },
      { name: 'GPIOHistory', schema: GPIOHistorySchema },
      { name: 'AuditLog', schema: AuditLogSchema },
    ]),
    CacheModule.registerAsync(RedisOptions),
    forwardRef(() => AlertModule),
    forwardRef(() => InventoryModule),
    forwardRef(() => WorkflowModule),
    forwardRef(() => DeviceWorkflowModule),
    OrganisationModule,
    SensorModule,
    PreferencesModule,
  ],
  controllers: [
    FarmController,
    ReservoirController,
    PolyhouseController,
    ZoneController,
    NurseryController,
    DeviceController,
    DeviceV2Controller,
    FarmDeviceV2Controller,
    DeviceConfigurationController,
    ControlController,
    // DeviceWorkflowController,
    AuditLogController,
  ],
  providers: [
    ChirpStackService,
    FarmService,
    FarmRepo,
    PolyhouseService,
    PolyhouseRepository,
    ZoneService,
    ZoneRepository,
    NurseryRepository,
    NurseryService,
    DeviceService,
    Deviceepository,
    ReservoirService,
    ReservoirRepository,
    DeviceV2Service,
    DeviceV2Repo,
    QRService,
    BundleRepo,
    DeviceConfigurationService,
    DeviceConfigurationRepository,
    ControlService,
    ControlRepository,
    GPIOHistoryService,
    GPIOHistoryRepository,
    UniversalUnitConverter,
    AuditLogService,
    AuditLogRepository,
  ],
  exports: [
    FarmService,
    FarmRepo,
    PolyhouseService,
    PolyhouseRepository,
    ZoneService,
    ZoneRepository,
    NurseryRepository,
    NurseryService,
    Deviceepository,
    ReservoirService,
    ReservoirRepository,
    DeviceV2Service,
    DeviceV2Repo,
    BundleRepo,
    DeviceConfigurationService,
    DeviceConfigurationRepository,
    ControlService,
    ControlRepository,
    GPIOHistoryService,
    GPIOHistoryRepository,
    AuditLogService,
    AuditLogRepository,
  ],
})
export class FarmModule {}
