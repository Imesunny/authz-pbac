import { Module } from '@nestjs/common';
import { AnalyticsController } from '@analytics/analytics.controller';
import { AnalyticsService } from '@analytics/analytics.service';
import { AnalyticsRepo } from '@analytics/repo/analytics.repo';
import { TasksModule } from '@tasks/tasks.module';
import { WhatsAppModule } from '@channel/whatsapp/whats-app.module';
import { UsersModule } from '@user/user.module';
import { HttpModule } from '@nestjs/axios';
import { AlertModule } from 'rule/alert-config.module';
import { InventoryModule } from '@inventory/inventory.module';
import { FarmModule } from '@farm/farm.module';
import { WorkflowModule } from '@workflow/workflow.module';
import { PreferencesModule } from 'preferences/preferences.module';
// import { OpenMeteoClient } from '@shared/open-meteo/open-meteo.client';
import { OpenMeteoModule } from '@shared/open-meteo/open-meteo.module';
import { UniversalUnitConverter } from '@shared/utils/universal-unit-converter';

@Module({
  imports: [
    TasksModule,
    WhatsAppModule,
    UsersModule,
    HttpModule,
    AlertModule,
    InventoryModule,
    FarmModule,
    WorkflowModule,
    PreferencesModule,
    OpenMeteoModule,
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, AnalyticsRepo, UniversalUnitConverter],
  exports: [AnalyticsService, AnalyticsRepo],
})
export class AnalyticsModule {}
