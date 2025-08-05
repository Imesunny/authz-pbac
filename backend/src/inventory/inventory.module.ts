import { Module, forwardRef } from '@nestjs/common';
import { InventoryController } from '@inventory/inventory.controller';
import { AlertModule } from 'rule/alert-config.module';
import { InventoryService } from './inventory.service';
import { InventoryRepo } from './repo/inventory.repo';
import { FarmModule } from '@farm/farm.module';
import { SensorModule } from '@sensor/sensor.module';
import { InventoryMapper } from './mapper/inventory.mapper';

@Module({
  controllers: [InventoryController],
  imports: [AlertModule, forwardRef(() => FarmModule), SensorModule],
  providers: [InventoryService, InventoryRepo, InventoryMapper],
  exports: [InventoryService, InventoryRepo, InventoryMapper],
})
export class InventoryModule {}
