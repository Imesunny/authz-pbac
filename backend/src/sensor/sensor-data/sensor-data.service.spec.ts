import { Test, TestingModule } from '@nestjs/testing';
import { SensorDataService } from './sensor-data.service';
import { SensorDataController } from '@sensor/sensor-data/sensor-data.controller';
import { PrismaDBModule } from '@database/prisma-db.module';
import { SensorModule } from '@sensor/sensor.module';
import { FarmRepo } from '@farm/repo/farm.repo';
import { PrismaRepository } from '@database/prisma.repository';
import { FileService } from '@sensor/file.service';
import { S3Service } from '@shared/aws/s3.service';
import { ParameterRepository } from '@sensor/repo/parameter.repository';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SensorDataRepository } from '@sensor/repo/sensor-data.repo';
import { FarmService } from '@farm/farm.service';
import { SensorService } from '@sensor/sensor.service';
import { PrismaService } from '@database/prisma.service';
import { ConfigurationService } from '@configuration/configuration.service';
import { CreateSensorDataDTO } from '@sensor/dto/sensor.dto';
import { RequestContext } from '@shared/context/context.request';
import { ClsModule, ClsService } from 'nestjs-cls';
import { ContextModule } from '@shared/context/context.module';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import { SensorRepository } from '@sensor/repo/sensor.repo';
import { SensorEntity } from '@sensor/entity/sensor.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('SensorDataController', () => {
  let controller: SensorDataController;
  let context: RequestContext;
  let cls: ClsService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [PrismaDBModule, SensorModule, ClsModule, ContextModule],
      providers: [
        SensorDataService,
        SensorDataRepository,
        FarmService,
        FarmRepo,
        SensorService,
        PrismaService,
        PrismaRepository,
        EventEmitter2,
        ParameterRepository,
        S3Service,
        FileService,
        PrismaRepository,
        ConfigurationService,
        ConfigurationService,
        ParameterRepository,
        SensorDataRepository,
        PrismaQueryExecute,
        QueryBuilder,
        SensorRepository,
      ],
    }).compile();

    controller = module.get<SensorDataController>(SensorDataController);
    cls = module.get<ClsService>(ClsService);
    context = module.get<RequestContext>(RequestContext);
  });

  describe('create sensor data', () => {
    it('create sensor data for polyhouse', async () => {
      await cls.run(async () => {
        context.setOrganisationId('or02de7ab8');

        const createDataDTO: CreateSensorDataDTO = {
          polyhouse: {
            id: 'plbaec15d1',
          },
          parameters: [
            {
              parameterId: 'PMEXH1A2B3S',
              value: 2,
              time: 1719236779,
            },
          ],
        };

        const response: SensorEntity = await controller.createSensorData(
          createDataDTO,
          'fmbf746f17',
          'dvfa398532',
          'snff64e987',
        );
        expect(response).toHaveProperty('sensorId');
      });
    }, 10000);
    it('create sensor data for zoneId', async () => {
      await cls.run(async () => {
        context.setOrganisationId('or02de7ab8');

        const createDataDTO: CreateSensorDataDTO = {
          polyhouse: {
            id: 'plbaec15d1',
            zoneId: 'zn20eb659a',
          },
          parameters: [
            {
              parameterId: 'PMEXH1A2B3S',
              value: 2,
              time: 1719236779,
            },
          ],
        };

        const response: SensorEntity = await controller.createSensorData(
          createDataDTO,
          'fmbf746f17',
          'dvfa398532',
          'snff64e987',
        );
        expect(response).toHaveProperty('sensorId');
      });
    }, 10000);

    it('create sensor data for nursery and zone together', async () => {
      await cls.run(async () => {
        context.setOrganisationId('or02de7ab8');

        const createDataDTO: CreateSensorDataDTO = {
          polyhouse: {
            id: 'plbaec15d1',
            zoneId: 'zn20eb659a',
            nurseryId: 'nrsaryId',
          },
          parameters: [
            {
              parameterId: 'PMEXH1A2B3S',
              value: 2,
              time: 1719236779,
            },
          ],
        };

        const response = controller.createSensorData(
          createDataDTO,
          'fmbf746f17',
          'dvfa398532',
          'snff64e987',
        );

        await expect(response).rejects.toBeInstanceOf(BadRequestException);
      });
    }, 10000);
    it('create sensor data with invalid farmId', async () => {
      await cls.run(async () => {
        context.setOrganisationId('or02de7ab8');

        const createDataDTO: CreateSensorDataDTO = {
          polyhouse: {
            id: 'plbaec15d1',
            zoneId: 'zn20eb659a',
          },
          parameters: [
            {
              parameterId: 'PMEXH1A2B3S',
              value: 2,
              time: 1719236779,
            },
          ],
        };

        const response = controller.createSensorData(
          createDataDTO,
          'invalidFarmId',
          'dvfa398532',
          'snff64e987',
        );

        await expect(response).rejects.toBeInstanceOf(NotFoundException);
      });
    }, 10000);

    it('create sensor data with invalid polyhouseId, zoneId and NurseryId', async () => {
      await cls.run(async () => {
        context.setOrganisationId('or02de7ab8');

        const createDataDTO: CreateSensorDataDTO = {
          polyhouse: {
            id: 'invalidId',
            zoneId: 'invalidId',
          },
          parameters: [
            {
              parameterId: 'PMEXH1A2B3S',
              value: 2,
              time: 1719236779,
            },
          ],
        };

        const response = controller.createSensorData(
          createDataDTO,
          'fmbf746f17',
          'dvfa398532',
          'snff64e987',
        );

        await expect(response).rejects.toBeInstanceOf(BadRequestException);
      });
    }, 10000);
    it('create sensor data with invalid sensorId', async () => {
      await cls.run(async () => {
        context.setOrganisationId('or02de7ab8');

        const createDataDTO: CreateSensorDataDTO = {
          polyhouse: {
            id: 'plbaec15d1',
            zoneId: 'zn20eb659a',
          },
          parameters: [
            {
              parameterId: 'PMEXH1A2B3S',
              value: 2,
              time: 1719236779,
            },
          ],
        };

        const response = controller.createSensorData(
          createDataDTO,
          'invalidFarmId',
          'dvfa398532',
          'invalidId',
        );

        await expect(response).rejects.toBeInstanceOf(NotFoundException);
      });
    }, 10000);
  });
});
