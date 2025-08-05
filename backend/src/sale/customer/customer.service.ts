import { Injectable } from '@nestjs/common';
import {
  CreateCustomerEntity,
  CustomerEntity,
  UpdateCustomerEntity,
} from '@customer/entity/customer.entity';
import { CustomerRepository } from '@customer/repo/customer.repo';
import { NotFoundHTTPException } from '@error/error';

@Injectable()
export class CustomerService {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async createCustomer(
    customerEntity: CreateCustomerEntity,
  ): Promise<CustomerEntity> {
    // const customer = await this.customerRepository.getCustomerByPhoneNumber(
    //   customerEntity.phoneNumber,
    // );
    // if (customer) {
    //   throw ConflictRequestHttpException(
    //     'customer already exists with this number',
    //   );
    // }

    return await this.customerRepository.insert(customerEntity);
  }

  async getCustomer(customerId: string): Promise<CustomerEntity> {
    return await this.customerRepository.getCustomer(customerId);
  }

  async updateCustomer(
    customerId: string,
    updateCustomer: UpdateCustomerEntity,
  ): Promise<CustomerEntity> {
    const customer = await this.getCustomer(customerId);
    if (!customer) {
      throw NotFoundHTTPException('customer not found with id: ' + customerId);
    }

    return await this.customerRepository.updateCustomer(
      customerId,
      updateCustomer,
    );
  }

  async getCustomers(): Promise<CustomerEntity[]> {
    return await this.customerRepository.getCustomers();
  }

  async deleteCustomer(customerId: string): Promise<void> {
    return await this.customerRepository.deleteCustomer(customerId);
  }
}
