import { Test, TestingModule } from '@nestjs/testing';
import { InventoryController } from '@inventory/inventory.controller';
import { InVoiceUploadReqDTO } from '@inventory/dto/inventory.dto';
import { InventoryService } from '@inventory/inventory.service';
import { InventoryRepo } from '@inventory/repo/inventory.repo';
import { S3Service } from '@shared/aws/s3.service';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { FarmService } from '@farm/farm.service';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { FarmRepo } from '@farm/repo/farm.repo';
import { PrismaDBModule } from '@database/prisma-db.module';
import { ClsModule, ClsService } from 'nestjs-cls';
import { RequestContext } from '@shared/context/context.request';
import { FarmID, OrganisationID, UserID } from '../test.account';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ContextModule } from '@shared/context/context.module';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import { InventoryMapper } from '@inventory/mapper/inventory.mapper';

describe('InventoryController', () => {
  let controller: InventoryController;
  // let context: RequestContext;
  let cls: ClsService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InventoryController],
      imports: [PrismaDBModule, ClsModule, ContextModule],
      providers: [
        InventoryService,
        InventoryRepo,
        S3Service,
        ConfigurationService,
        FarmService,
        FarmRepo,
        PrismaService,
        PrismaRepository,
        RequestContext,
        PrismaQueryExecute,
        QueryBuilder,
        InventoryMapper,
      ],
    }).compile();

    controller = module.get<InventoryController>(InventoryController);
    cls = module.get<ClsService>(ClsService);
    // context = module.get<RequestContext>(RequestContext);
  });

  describe('create invoice upload urls', () => {
    it('createInvoiceUploadURLs', async () => {
      await cls.run(async () => {
        cls.set('organisationId', OrganisationID);
        cls.set('userId', UserID);

        const invoiceUploadBodyDTOs: InVoiceUploadReqDTO = {
          inventoryId: '66f14c8d3a22feaf368008b4',
          files: [
            {
              fileName: 'image.png',
              sha256:
                '8857e86b0ff01bb56c4402bdd685d3d6f0aeafe30d69b6c19ecb4736c4696f69',
              contentType: 'image/png',
              size: 139881,
            },
            {
              fileName: 'Ticket.pdf',
              sha256:
                '8857e86b0ff01bb56c4402bdd685d3d6f0aeafe30d69b6c19ecb4736c4696f69',
              contentType: 'image/pdf',
              size: 36186,
            },
          ],
        };

        const URLs = await controller.generateInvoiceURLs(
          'fmbf746f17',
          invoiceUploadBodyDTOs,
        );

        expect(URLs.length).toBeGreaterThan(0);
      });
    }, 10000);
    it('createInvoiceUploadURLsWithWrongExtension', async () => {
      const invoiceUploadBodyDTOs: InVoiceUploadReqDTO = {
        inventoryId: '66f14c8d3a22feaf368008b4',
        files: [
          {
            fileName: 'image.bpmn',
            sha256:
              '8857e86b0ff01bb56c4402bdd685d3d6f0aeafe30d69b6c19ecb4736c4696f69',
            contentType: 'image/bpmn',
            size: 139881,
          },
          {
            fileName: 'Ticket.pdf',
            sha256:
              '8857e86b0ff01bb56c4402bdd685d3d6f0aeafe30d69b6c19ecb4736c4696f69',
            contentType: 'image/pdf',
            size: 36186,
          },
        ],
      };

      await expect(
        controller.generateInvoiceURLs(FarmID, invoiceUploadBodyDTOs),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
    it('createInvoiceUploadURLsWithInvalidFarmId', async () => {
      const invoiceUploadBodyDTOs: InVoiceUploadReqDTO = {
        inventoryId: '66f14c8d3a22feaf368008b4',
        files: [
          {
            fileName: 'image.png',
            sha256:
              '8857e86b0ff01bb56c4402bdd685d3d6f0aeafe30d69b6c19ecb4736c4696f69',
            contentType: 'image/png',
            size: 139881,
          },
          {
            fileName: 'Ticket.pdf',
            sha256:
              '8857e86b0ff01bb56c4402bdd685d3d6f0aeafe30d69b6c19ecb4736c4696f69',
            contentType: 'image/pdf',
            size: 36186,
          },
        ],
      };

      await expect(
        controller.generateInvoiceURLs('invalidID', invoiceUploadBodyDTOs),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
    it('createInvoiceUploadURLsWithInvalidInventoryId', async () => {
      const invoiceUploadBodyDTOs: InVoiceUploadReqDTO = {
        inventoryId: '66c2d6f6387af889e48429eb',
        files: [
          {
            fileName: 'image.png',
            sha256:
              '8857e86b0ff01bb56c4402bdd685d3d6f0aeafe30d69b6c19ecb4736c4696f69',
            contentType: 'image/png',
            size: 139881,
          },
          {
            fileName: 'Ticket.pdf',
            sha256:
              '8857e86b0ff01bb56c4402bdd685d3d6f0aeafe30d69b6c19ecb4736c4696f69',
            contentType: 'image/pdf',
            size: 36186,
          },
        ],
      };

      await expect(
        controller.generateInvoiceURLs('invalidID', invoiceUploadBodyDTOs),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
