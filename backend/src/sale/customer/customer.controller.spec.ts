import { Test, TestingModule } from '@nestjs/testing';
import { CustomerController } from '@customer/customer.controller';
import { ClsModule, ClsService } from 'nestjs-cls';
import { RequestContext } from '@shared/context/context.request';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import { ContextModule } from '@shared/context/context.module';
import { OrganisationID } from '../../test.account';
import { CreateCustomerDTO } from '@customer/dto/customer.dto';
import { AddressType } from '@shared/dto/dto';
import { CustomerModule } from '@customer/customer.module';

describe('SaleController', () => {
  let controller: CustomerController;
  let context: RequestContext;
  let cls: ClsService;
  let customerId: string = '';

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ClsModule, ContextModule, CustomerModule],
      controllers: [CustomerController],
      providers: [
        PrismaService,
        PrismaRepository,
        PrismaQueryExecute,
        QueryBuilder,
        RequestContext,
      ],
    }).compile();

    controller = module.get<CustomerController>(CustomerController);
    cls = module.get<ClsService>(ClsService);
    context = module.get<RequestContext>(RequestContext);
  });

  describe('create customer', () => {
    it('CreateCustomerWithBasicDetails', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const createCustomerDTO: CreateCustomerDTO = {
          name: 'ITC pvt ltd',
          ownerName: 'ITC pvt ltd',
          phoneNumber: '85293' + generateFiveDigitRandomNumber(),
          addresses: [
            {
              type: AddressType.Shipping,
              state: 'Rajasthan',
              area: 'area will be here',
              pinCode: '123123',
              city: 'Pune',
              country: 'INDIA',
            },
            {
              type: AddressType.Billing,
              state: 'Rajasthan',
              area: 'area will be here',
              pinCode: '123123',
              city: 'Pune',
              country: 'INDIA',
            },
          ],
          email: 'hsoni2962@gmail.com',
        };

        const customerRes = controller.creteCustomer(createCustomerDTO);
        expect(await customerRes).toHaveProperty('id');
      });
    }, 20000);
    it('CreateCustomerWithAllDetails', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const createCustomerDTO: CreateCustomerDTO = {
          name: 'ITC pvt ltd',
          ownerName: 'ITC pvt ltd',
          phoneNumber: '85293' + generateFiveDigitRandomNumber(),
          addresses: [
            {
              type: AddressType.Shipping,
              state: 'Rajasthan',
              area: 'area will be here',
              pinCode: '123123',
              city: 'Pune',
              country: 'INDIA',
            },
            {
              type: AddressType.Billing,
              state: 'Rajasthan',
              area: 'area will be here',
              pinCode: '123123',
              city: 'Pune',
              country: 'INDIA',
            },
          ],
          email: 'hsoni2962@gmail.com',
          bankDetail: {
            bankName: 'state bank of india',
            accountNo: '61224922631',
            ifscCode: 'SBIN0031676',
            branch: 'bhilwara',
          },
          legal: {
            fssai: '08AAACT2727Q1ZW',
            gst: '08AAACT2727Q1ZW',
            pan: 'MYPPS0529F',
            tan: '08AAACT2727Q1ZW',
          },
        };

        const customerRes = await controller.creteCustomer(createCustomerDTO);
        if (customerRes) {
          customerId = customerRes.id;
        }
        expect(customerRes).toHaveProperty('id');
      });
    }, 10000);
    // it('CreateCustomerWithInvalidDetails', async () => {
    //   await cls.run(async () => {
    //     context.setOrganisationId(OrganisationID);
    //     const createCustomerDTO: CreateCustomerDTO = {
    //       name: 'ITC pvt ltd',
    //       ownerName: 'ITC pvt ltd',
    //       phoneNumber: '87653',
    //       addresses: [
    //         {
    //           type: AddressType.Shipping,
    //           state: 'Rajasthan',
    //           area: 'area will be here',
    //           pinCode: '123123',
    //           city: 'Pune',
    //           country: 'INDIA',
    //         },
    //         {
    //           type: AddressType.Billing,
    //           state: 'Rajasthan',
    //           area: 'area will be here',
    //           pinCode: '123123',
    //           city: 'Pune',
    //           country: 'INDIA',
    //         },
    //       ],
    //       email: 'hsoni2962@gmail.com',
    //       bankDetail: {
    //         bankName: 'state bank of india',
    //         accountNo: '61224922631',
    //         ifscCode: 'SBIN0031676',
    //         branch: 'bhilwara'
    //       },
    //       legal: {
    //         fssai: '08AAACT2727Q1ZW',
    //         gst: '08AAACT2727Q1ZW',
    //         pan: 'MYPPS0529F',
    //         tan: '08AAACT2727Q1ZW',
    //       },
    //     };
    //
    //     const customerRes = controller.creteCustomer(createCustomerDTO);
    //     expect(await customerRes).toHaveProperty('id');
    //   });
    // }, 10000);
    it('GetCustomer', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const customerRes = await controller.getCustomer(customerId);
        expect(customerRes).toHaveProperty('id');
      });
    }, 10000);
    it('DeleteCustomer', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const customerRes = await controller.deleteCustomer(customerId);
        expect(customerRes).toHaveProperty('count');
      });
    }, 10000);
    it('GetCustomerList', async () => {
      await cls.run(async () => {
        context.setOrganisationId(OrganisationID);
        const customerRes = await controller.getCustomers();
        expect(customerRes.length).toBeGreaterThan(0);
      });
    }, 10000);
  });
});

function generateFiveDigitRandomNumber() {
  return Math.floor(Math.random() * 90000) + 10000;
}
