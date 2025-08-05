import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from '@analytics/analytics.service';
import { AnalyticsRepo } from '@analytics/repo/analytics.repo';
import { ClsModule } from 'nestjs-cls';
import { FarmMetricsDto } from '@farm/dto/farm.dto';
import { PrismaService } from '@shared/database/prisma.service';
import { PrismaRepository } from '@shared/database/prisma.repository';
import { InstanceService } from '@workflow/instance/instance.service';
import { InstanceRepo } from '@workflow/repo/instance.repo';
import { PrismaQueryExecute } from '@shared/database/prisma.query.execute';
import { QueryBuilder } from '@shared/database/prisma.query';
import { RequestContext } from '@shared/context/context.request';
import { FarmService } from '@farm/farm.service';
import { FarmRepo } from '@farm/repo/farm.repo';
import { DeviceService } from '@farm/device/device.service';
import { OpenWeatherClient } from '@external/open-weather/open-weather.client';
import { Deviceepository } from '@farm/repo/device.repo';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { HttpModule } from '@nestjs/axios';
import { CacheModule } from '@nestjs/cache-manager';
import { RedisOptions } from '@farm/farm.module';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { ConfigService } from 'aws-sdk';
import { ConfigModule } from '@nestjs/config';
import * as fs from 'fs';
import * as yaml from 'yaml';
import * as path from 'path';
import { InventoryService } from '@inventory/inventory.service';
import { InventoryRepo } from '@inventory/repo/inventory.repo';
import { TaskRepo } from '@tasks/repo/task.repo';
import { TaskService } from '@tasks/tasks.service';
import { WhatsAppService } from '@channel/whatsapp/whats-app.service';
import { WhatsappRepo } from '@channel/whatsapp/repo/whats-app.repo';
import { S3Service } from '@shared/aws/s3.service';
import { UserService } from '@user/user.service';
import { PolyhouseService } from '@farm/polyhouse/polyhouse.service';
import { UserRepo } from '@user/repo/user.repo';
import { CognitoService } from '@shared/aws/cognito.service';
import { SnsClient } from '@external/sns/sns.client';
import { PolyhouseRepository } from '@farm/repo/polyhouse.repo';
import { FindOneQueryBuild } from '@shared/database/prisma.find.builder';
import { SnsService } from '@shared/aws/sns.service';
import { WhatsAppClient } from '@external/whats-app/whats.app.client';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AnalyticsType } from './const';
import { AnalyticsGraphDto } from './dto/analytics.dto';

describe('AnalyticsController', () => {
  let controller: AnalyticsController;
  // let analyticsService: AnalyticsService;

  const configFilePath = path.join(
    __dirname,
    '..',
    '..',
    'config',
    'config.local.yaml',
  );
  const config = yaml.parse(fs.readFileSync(configFilePath, 'utf8'));
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ClsModule.forRoot(),
        HttpModule,
        CacheModule.registerAsync(RedisOptions),
        ConfigModule.forRoot({
          load: [() => config],
        }),
      ],
      controllers: [AnalyticsController],
      providers: [
        PrismaService,
        AnalyticsService,
        AnalyticsRepo,
        PrismaRepository,
        InstanceService,
        InstanceRepo,
        PrismaQueryExecute,
        QueryBuilder,
        RequestContext,
        FarmService,
        FarmRepo,
        DeviceService,
        OpenWeatherClient,
        Deviceepository,
        EventEmitter2,
        ConfigurationService,
        ConfigService,
        InventoryService,
        InventoryRepo,
        TaskRepo,
        TaskService,
        WhatsAppService,
        WhatsappRepo,
        S3Service,
        UserService,
        PolyhouseService,
        UserRepo,
        CognitoService,
        SnsClient,
        PolyhouseRepository,
        FindOneQueryBuild,
        SnsService,
        WhatsAppClient,
      ],
    }).compile();

    controller = module.get<AnalyticsController>(AnalyticsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return mortality rate when type is MORTALITY_RATIO', async () => {
    const farmId = 'fm3f13a223';
    const result: AnalyticsGraphDto = await controller.getFarmAnalyticsGraph(
      farmId,
      AnalyticsType.MORTALITY_RATIO,
    );

    expect(result).toHaveProperty('chartOption');
    expect(result).toHaveProperty('timeline');
    expect(result).toHaveProperty('graphData');
  });

  it('should return harvest data when type is HARVEST_BY_BATCH', async () => {
    const farmId = 'fm3f13a223';

    const result: AnalyticsGraphDto = await controller.getFarmAnalyticsGraph(
      farmId,
      AnalyticsType.HARVEST_BY_BATCH,
    );

    expect(result).toHaveProperty('chartOption');
    expect(result).toHaveProperty('timeline');
    expect(result).toHaveProperty('graphData');
  });

  it('should return task data when type is TASK', async () => {
    const farmId = 'fm3f13a223';

    const result: AnalyticsGraphDto = await controller.getFarmAnalyticsGraph(
      farmId,
      AnalyticsType.TASK,
    );

    expect(result).toHaveProperty('chartOption');
    expect(result).toHaveProperty('timeline');
    expect(result).toHaveProperty('graphData');
  });

  it('should throw BadRequestException for an invalid type', async () => {
    const farmId = 'fm3f13a223';
    const invalidType = 'invalid_type' as AnalyticsType;

    await expect(
      controller.getFarmAnalyticsGraph(farmId, invalidType),
    ).rejects.toThrow(BadRequestException);
  });

  it('should handle missing farmId', async () => {
    const farmId = '';
    const type = AnalyticsType.TASK;

    await expect(
      controller.getFarmAnalyticsGraph(farmId, type),
    ).rejects.toThrow();
  });

  it('should throw NotFoundException if farm is not found', async () => {
    await expect(
      controller.getFarmAnalyticsGraph('invalidFarmId', AnalyticsType.TASK),
    ).rejects.toThrow(NotFoundException);
  });

  it('should return farm metrics', async () => {
    const result: FarmMetricsDto = await controller.getFarmMetrics(
      'fm3f13a223',
    );
    expect(result).toEqual(
      expect.objectContaining({
        polyhouses: expect.any(Number),
        reservoirs: expect.any(Number),
        nurseries: expect.any(Number),
        zones: expect.any(Number),
        farmUtilization: expect.any(String),
        availableInventory: expect.any(String),
        overdueTasks: expect.any(Number),
        alarms: expect.any(Number),
      }),
    );
  });

  it('should throw NotFoundException if farm is not found', async () => {
    await expect(controller.getFarmMetrics('invalidFarmId')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should handle missing farmId', async () => {
    const farmId = '';
    await expect(controller.getFarmMetrics(farmId)).rejects.toThrow();
  });
});
