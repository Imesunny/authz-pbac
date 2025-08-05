import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CustomerService } from '@customer/customer.service';
import {
  CreateCustomerDTO,
  UpdateCustomerDTO,
} from '@customer/dto/customer.dto';
import { CustomerMapper } from '@customer/mapper/customer.mapper';

@Controller('sales/customers')
export class CustomerController {
  constructor(
    private customerService: CustomerService,
    private customerMapper: CustomerMapper,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async creteCustomer(@Body() createCustomerDTO: CreateCustomerDTO) {
    const entity =
      this.customerMapper.createCustomerDTOToEntity(createCustomerDTO);
    const customerEntity = await this.customerService.createCustomer(entity);

    return this.customerMapper.CustomerEntityToDTO(customerEntity);
  }

  @Get(':customerId')
  @HttpCode(HttpStatus.OK)
  async getCustomer(@Param('customerId') customerId: string) {
    const customerEntity = await this.customerService.getCustomer(customerId);

    return this.customerMapper.CustomerEntityToDTO(customerEntity);
  }

  @Patch(':customerId')
  @HttpCode(HttpStatus.OK)
  async updateCustomer(
    @Param('customerId') customerId: string,
    @Body() updateCustomer: UpdateCustomerDTO,
  ) {
    const customerEntity = await this.customerService.updateCustomer(
      customerId,
      this.customerMapper.UpdateCustomerDTOtoEntity(updateCustomer),
    );

    return this.customerMapper.CustomerEntityToDTO(customerEntity);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getCustomers() {
    return await this.customerService.getCustomers();
  }

  @Delete(':customerId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteCustomer(@Param('customerId') customerId: string) {
    return await this.customerService.deleteCustomer(customerId);
  }
}
