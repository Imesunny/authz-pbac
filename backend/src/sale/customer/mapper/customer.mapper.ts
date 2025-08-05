import {
  CreateCustomerDTO,
  CustomerDTO,
  UpdateCustomerDTO,
} from '@customer/dto/customer.dto';
import {
  CreateCustomerEntity,
  CustomerEntity,
  UpdateCustomerEntity,
} from '@customer/entity/customer.entity';
import { Injectable } from '@nestjs/common';
import { RequestContext } from '@shared/context/context.request';
import { AddressMapper } from '@shared/mapper/address.mapper';

@Injectable()
export class CustomerMapper {
  constructor(
    private context: RequestContext,
    private addressMapper: AddressMapper,
  ) {}
  createCustomerDTOToEntity(dto: CreateCustomerDTO): CreateCustomerEntity {
    return {
      name: dto.name,
      ownerName: dto.ownerName,
      email: dto.email,
      phoneNumber: dto.phoneNumber,
      bankDetail: dto.bankDetail,
      organisationId: this.context.getOrganisationId(),
      legal: dto.legal,
      addresses: dto.addresses
        ? this.addressMapper.toEntities(dto.addresses)
        : dto.addresses,
    };
  }

  CustomerEntityToDTO(entity: CustomerEntity | null): CustomerDTO | undefined {
    if (!entity) {
      return;
    }

    return {
      id: entity.id,
      name: entity.name,
      phoneNumber: entity.phoneNumber,
      email: entity.email,
      legal: entity.legal,
      bankDetail: entity.bankDetail,
      ownerName: entity.ownerName,
      organisationId: entity.organisationId,
      addresses: entity.addresses
        ? this.addressMapper.toDTOs(entity.addresses)
        : [],
    };
  }

  UpdateCustomerDTOtoEntity(dto: UpdateCustomerDTO): UpdateCustomerEntity {
    return {
      name: dto.name,
      ownerName: dto.ownerName,
      email: dto.email,
      phoneNumber: dto.phoneNumber,
      bankDetail: dto.bankDetail,
      legal: dto.legal,
      addresses: dto.addresses
        ? this.addressMapper.toEntities(dto.addresses)
        : dto.addresses,
    };
  }
}
