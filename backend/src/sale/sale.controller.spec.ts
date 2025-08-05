import { Test, TestingModule } from '@nestjs/testing';
import { SaleOrderController } from '@sale/sale-order.controller';
import { RequestContext } from '@shared/context/context.request';
import { ClsService } from 'nestjs-cls';
import { FarmID, OrganisationID } from '../test.account';
import {
  CreateSaleOrderDTO,
  PaymentMode,
  UpdateSaleDTO,
} from '@sale/dto/sale.dto';
import * as yaml from 'yaml';
import * as path from 'path';
import * as fs from 'fs';
import { InventoryModule } from '@inventory/inventory.module';
import { SaleModule } from '@sale/sale.module';
import { FarmModule } from '@farm/farm.module';
import { AddressType } from '@shared/dto/dto';
import { SharedModule } from '../common/common.module';
describe('SaleController', () => {
  let controller: SaleOrderController;
  let context: RequestContext;
  let cls: ClsService;
  let createdSaleId = '';

  const configFilePath = path.join(
    __dirname,
    '..',
    '..',
    'config',
    'config.local.yaml',
  );
  const config = yaml.parse(fs.readFileSync(configFilePath, 'utf8'));

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [SharedModule, SaleModule, FarmModule, InventoryModule],
      controllers: [SaleOrderController],
      providers: [],
    }).compile();

    controller = module.get<SaleOrderController>(SaleOrderController);
    cls = module.get<ClsService>(ClsService);
    context = module.get<RequestContext>(RequestContext);
  });

  describe('create Sale', () => {
    it('CreateSale', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const createSaleDTO: CreateSaleOrderDTO = {
          customerId: '676a57faba8ab483bb456f5a',
          shipmentDate: 1735065000000,
          orderDate: 1735065000000,
          paymentMode: PaymentMode.Cash,
          shippingAddress: {
            type: AddressType.Shipping,
            state: 'Rajasthan',
            area: 'area will be here',
            pinCode: '123123',
            city: 'Pune',
            country: 'India',
          },
          billingAddress: {
            type: AddressType.Billing,
            state: 'Rajasthan',
            area: 'area will be here',
            pinCode: '123123',
            city: 'Pune',
            country: 'India',
          },
          placeOfSupply: 'malabar sealand',
          terms: 'decided by malabar rules',
          item: [
            {
              cropId: '6578b95cade8930415fc0482',
              cropPrice: 10,
              quantity: 10,
              unit: 'nos',
            },
          ],
        };

        const sale = await controller.creteSale(createSaleDTO, FarmID);
        expect(sale).toHaveProperty('customerId');
        createdSaleId = sale.id;
      });
    }, 10000);
    it('CreateSaleWithInvalidFarmId', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const createSaleDTO: CreateSaleOrderDTO = {
          customerId: '674413a3537b6d17bab4efc7',
          shipmentDate: 1728539414889,
          orderDate: 1728539414889,
          paymentMode: PaymentMode.Cash,
          shippingAddress: {
            type: AddressType.Shipping,
            state: 'Rajasthan',
            area: 'area will be here',
            pinCode: '123123',
            city: 'Pune',
            country: 'India',
          },
          billingAddress: {
            type: AddressType.Billing,
            state: 'Rajasthan',
            area: 'area will be here',
            pinCode: '123123',
            city: 'Pune',
            country: 'India',
          },
          placeOfSupply: 'malabar sealand',
          terms: 'decided by malabar rules',
          item: [
            {
              cropId: '6578b95cade8930415fc0482',
              cropPrice: 10,
              quantity: 10,
              unit: '',
            },
          ],
        };
        try {
          await controller.creteSale(createSaleDTO, 'farmInvalidId');
        } catch (error) {
          expect(error.message).toBe('farm not found with id: farmInvalidId');
        }
      });
    }, 10000);
    it('CreateSaleWithInvalidCustomerId', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const createSaleDTO: CreateSaleOrderDTO = {
          customerId: '674413a3537b6d17bab4efc7',
          shipmentDate: 1728539414889,
          orderDate: 1728539414889,
          paymentMode: PaymentMode.Cash,
          shippingAddress: {
            type: AddressType.Shipping,
            state: 'Rajasthan',
            area: 'area will be here',
            pinCode: '123123',
            city: 'Pune',
            country: 'India',
          },
          billingAddress: {
            type: AddressType.Billing,
            state: 'Rajasthan',
            area: 'area will be here',
            pinCode: '123123',
            city: 'Pune',
            country: 'India',
          },
          placeOfSupply: 'malabar sealand',
          terms: 'decided by malabar rules',
          item: [
            {
              cropId: '6578b95cade8930415fc0482',
              cropPrice: 10,
              quantity: 10,
              unit: '',
            },
          ],
        };
        try {
          await controller.creteSale(createSaleDTO, FarmID);
        } catch (error) {
          expect(error.message).toBe(
            'customer not found with id: ' + createSaleDTO.customerId,
          );
        }
      });
    }, 10000);
    it('CreateSaleWithInvalidInventoryCropId', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const createSaleDTO: CreateSaleOrderDTO = {
          customerId: '676a57faba8ab483bb456f5a',
          shipmentDate: 1728539414889,
          orderDate: 1728539414889,
          paymentMode: PaymentMode.Cash,
          shippingAddress: {
            type: AddressType.Shipping,
            state: 'Rajasthan',
            area: 'area will be here',
            pinCode: '123123',
            city: 'Pune',
            country: 'India',
          },
          billingAddress: {
            type: AddressType.Billing,
            state: 'Rajasthan',
            area: 'area will be here',
            pinCode: '123123',
            city: 'Pune',
            country: 'India',
          },
          placeOfSupply: 'malabar sealand',
          terms: 'decided by malabar rules',
          item: [
            {
              cropId: '6578b95cade8930415fc0482',
              cropPrice: 10,
              quantity: 10,
              unit: 'kg',
            },
          ],
        };
        try {
          await controller.creteSale(createSaleDTO, FarmID);
        } catch (error) {
          expect(error.message).toBe('one of the crop is not valid');
        }
      });
    }, 10000);
    it('UpdateSale', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const updateSaleDTO: UpdateSaleDTO = {
          terms: 'updated term',
          item: [
            {
              cropId: '6578b95cade8930415fc0482',
              cropPrice: 10,
              quantity: 10,
              unit: 'kg',
            },
          ],
        };

        const sale = await controller.updateSale(
          createdSaleId,
          FarmID,
          updateSaleDTO,
        );
        expect(sale).toHaveProperty('id');
      });
    }, 10000);
    it('convertSale', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        try {
          await controller.convertSale(createdSaleId, FarmID);
        } catch (error) {
          expect(error.message).toBe('one of the crop is not valid');
        }
      });
    }, 10000);
    it('CreateSaleInvoice', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        console.log('saleId: ', createdSaleId);
        const sale = await controller.getSaleInvoice(createdSaleId, FarmID);
        expect(sale).toHaveProperty('saleId');
      });
    }, 10000);
    it('UpdateInvoice', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const updateSaleInvoice: UpdateSaleInvoiceDTO = {
          customerEmail: 'hsoni2962@gmail.com',
        };

        console.log('invoide saleId: ', createdSaleId);

        const sale = await controller.updateSaleInvoice(
          createdSaleId,
          FarmID,
          updateSaleInvoice,
        );
        expect(sale).toHaveProperty('saleId');
      });
    }, 10000);
    it('DeleteSale', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);

        const sale = await controller.deleteSale(createdSaleId, FarmID);

        expect(sale).toHaveProperty('count');
      });
    }, 10000);
  });
});
