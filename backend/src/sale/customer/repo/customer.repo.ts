import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { BaseRepository } from '@shared/repo/base.repo';
import { PrismaService } from '@database/prisma.service';
import { PrismaRepository } from '@database/prisma.repository';
import { PrismaQueryExecute } from '@database/prisma.query.execute';
import { QueryBuilder } from '@database/prisma.query';
import {
  CustomerEntity,
  UpdateCustomerEntity,
} from '@customer/entity/customer.entity';

@Injectable()
export class CustomerRepository extends BaseRepository<CustomerEntity> {
  constructor(
    public prisma: PrismaService,
    public prismaRepo: PrismaRepository,
    public query: PrismaQueryExecute,
    public queryBuild: QueryBuilder,
  ) {
    super(query, prisma.customer);
  }
  async insert(customer: any): Promise<CustomerEntity> {
    return await this.createOne(this.queryBuild.CreateBuilder().Data(customer));
  }

  async getCustomer(customerId: string): Promise<CustomerEntity> {
    return await this.findOne(
      this.queryBuild.FindOneBuilder().Where({ id: customerId }),
    );
  }

  async updateCustomer(
    customerId: string,
    updateCustomer: UpdateCustomerEntity,
  ): Promise<CustomerEntity> {
    return await this.updateById(
      this.queryBuild.UpdateByIdBuilder().Id(customerId).Data(updateCustomer),
    );
  }

  async getCustomers(): Promise<CustomerEntity[]> {
    return await this.findMany(this.queryBuild.FindBuilder());
  }

  async deleteCustomer(customerId: string): Promise<void> {
    return await this.deleteOne(
      this.queryBuild.DeleteOneBuilder().Where({ id: customerId }),
    );
  }

  async getCustomerByPhoneNumber(phoneNumber: string): Promise<CustomerEntity> {
    return await this.findOne(
      this.queryBuild.FindOneBuilder().Where({ phoneNumber: phoneNumber }),
    );
  }
}
