import { Module, forwardRef } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { CacheModuleAsyncOptions } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';
import { FarmModule } from '@farm/farm.module';
import { HttpModule } from '@nestjs/axios';
import { ConfigurationModule } from '@shared/configuration/configuration.module';
import { AlertRepo } from './repo/alert.repo';
import { AlertConfigService } from './alert-config.service';
import { SensorModule } from '@sensor/sensor.module';
import { OrganisationModule } from '@organisation/organisation.module';
import { NotificationModule } from '@external/notification.module';
import { UsersModule } from '@user/user.module';
import { JsonRulesService } from './json.rules';
import { AlertRuleRepo } from './repo/alert.rule.repo';
import { RuleExecutorService } from './ruleStrategy/rule-executor.service';
import { ChannelService } from './channel/channel.service';
import { ChannelRepo } from './repo/channel.repo';
import { AlertService } from './alert/alert.service';
import { AlertConfigController } from './alert-config.controller';
import { ChannelController } from './channel/channel.controller';
import { AlertController } from './alert/alert.controller';
import { RuleService } from './rule.service';
import { RuleRepository } from './repo/rule.repo';
import { RuleController } from './rule.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { RuleSchema } from './entity/rule.entity';

export const RedisOptions: CacheModuleAsyncOptions = {
  isGlobal: true,

  useFactory: async () => {
    try {
      const store = await redisStore({
        socket: {
          host: 'redis-18159.c212.ap-south-1-1.ec2.redns.redis-cloud.com',
          port: 18159,
        },
        password: 'HN3cKl7ypJg1qnKfop7AD5Kmf8IcRClf',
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
    MongooseModule.forFeature([{ name: 'Rule', schema: RuleSchema }]),
    CacheModule.registerAsync(RedisOptions),
    forwardRef(() => SensorModule),
    forwardRef(() => FarmModule),
    forwardRef(() => OrganisationModule),
    NotificationModule,
    forwardRef(() => UsersModule),
  ],
  providers: [
    JsonRulesService,
    AlertRuleRepo,
    RuleExecutorService,
    AlertConfigService,
    ChannelService,
    ChannelRepo,
    AlertService,
    AlertRepo,
    RuleService,
    RuleRepository,
  ],
  controllers: [
    AlertConfigController,
    ChannelController,
    AlertController,
    RuleController,
  ],
  exports: [
    JsonRulesService,
    AlertRuleRepo,
    RuleExecutorService,
    AlertConfigService,
    ChannelService,
    ChannelRepo,
    AlertService,
    AlertRepo,
    RuleService,
    RuleRepository,
  ],
})
export class AlertModule {}
