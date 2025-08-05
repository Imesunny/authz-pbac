import { Logger, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from '@auth/auth.module';
import { UsersModule } from '@user/user.module';
import { HealthController } from '@health/health.controller';
import { CropModule } from '@crop/crop.module';
import { ConfigurationModule } from '@shared/configuration/configuration.module';
import { EmptyResponseInterceptor } from '@shared/interceptors/empty-response.interceptor';
import { SensorModule } from '@sensor/sensor.module';
import { SseModule } from '@sse/sse.module';
import { PrismaDBModule } from '@shared/database/prisma-db.module';
import { FarmModule } from '@farm/farm.module';
import { TracingModule } from 'trace-nestjs';
import { UserContextService } from '@shared/userContext/user.context.service';
import { UserMiddleware } from '@shared/userContext/user.middleware';
import { ProductModule } from '@product/product.module';
import { ProductCategoryModule } from '@product-category/product-category.module';
import { InventoryModule } from '@inventory/inventory.module';
import { TasksModule } from '@tasks/tasks.module';
import { WorkflowModule } from '@workflow/workflow.module';
import { WhatsAppModule } from '@channel/whatsapp/whats-app.module';
import { AnalyticsModule } from '@analytics/analytics.module';
import { OrganisationModule } from '@organisation/organisation.module';
import { AlertModule } from 'rule/alert-config.module';
import { NotificationModule } from '@external/notification.module';
import { CostManagementModule } from './cost-management/cost-management.module';
import { SaleModule } from '@sale/sale.module';
import { CustomerModule } from '@sale/customer/customer.module';
import { SharedModule } from 'common/common.module';
import { MongooseDBModule } from '@shared/mongoose/mongoose.db.module';
import { OpenMeteoModule } from '@shared/open-meteo/open-meteo.module';
import { AuthorizationModule } from './authorization/authorization.module';

import { CombinedAuthGuard } from './auth/guards/combined-auth.guard';
import { PreferencesModule } from 'preferences/preferences.module';

@Module({
  imports: [
    ConfigurationModule,
    MongooseDBModule,
    //CacheModule.register({ isGlobal: true }),
    TracingModule.register({
      routes: ['*'],
      onRequest(uuid, next) {
        Logger.debug(`UUID of the request : ${uuid}`);
        next();
      },
    }),
    SharedModule,
    PrismaDBModule,
    OrganisationModule,
    AuthModule,
    UsersModule,
    CropModule,
    SensorModule,
    SseModule,
    ScheduleModule.forRoot(),
    FarmModule,
    ProductModule,
    ProductCategoryModule,
    InventoryModule,
    TasksModule,
    WorkflowModule,
    WhatsAppModule,
    AnalyticsModule,
    PreferencesModule,
    AlertModule,
    NotificationModule,
    AnalyticsModule,
    CostManagementModule,
    SaleModule,
    CustomerModule,
    OpenMeteoModule,
    AuthorizationModule,
  ],
  controllers: [AppController, HealthController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: EmptyResponseInterceptor,
    },

    {
      provide: APP_GUARD,
      useClass: CombinedAuthGuard,
    },
    AppService,
    UserContextService,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(UserMiddleware).forRoutes('*');
  }
}
