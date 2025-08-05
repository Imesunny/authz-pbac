import { Module } from '@nestjs/common';
import { CustomerController } from '@customer/customer.controller';
import { CustomerService } from '@customer/customer.service';
import { CustomerRepository } from '@customer/repo/customer.repo';
import { CustomerMapper } from '@customer/mapper/customer.mapper';
import { PrismaDBModule } from '@database/prisma-db.module';
import { SharedModule } from '../../common/common.module';
import { AddressMapper } from '@shared/mapper/address.mapper';

@Module({
  imports: [PrismaDBModule],
  controllers: [CustomerController],
  providers: [
    CustomerService,
    CustomerRepository,
    CustomerMapper,
    AddressMapper,
  ],
  exports: [CustomerService, CustomerRepository, CustomerMapper],
})
export class CustomerModule {}
