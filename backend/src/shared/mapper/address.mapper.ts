import { Injectable } from '@nestjs/common';
import { AddressDTO } from '@shared/dto/dto';
import { AddressEntity } from '@shared/entity/address.entity';
import { getMongoID, newMongoID, toMongoId } from '@database/mng-utils';

@Injectable()
export class AddressMapper {
  toEntity(dto: AddressDTO): AddressEntity | null {
    if (!dto) {
      return null;
    }
    const entity = new AddressEntity();
    entity.id = getMongoID(newMongoID());
    entity.state = dto.state;
    entity.pinCode = dto.pinCode;
    entity.area = dto.area;
    entity.city = dto.city;
    entity.country = dto.country;
    entity.type = dto.type;
    return entity;
  }

  toEntities(dtos: AddressDTO[]): AddressEntity[] {
    let entities: AddressEntity[] = [];

    for (const dto of dtos) {
      const entity = this.toEntity(dto);
      if (entity) {
        entities.push(entity);
      }
    }

    return entities;
  }

  toDTOs(entities: AddressEntity[]): AddressDTO[] {
    let dtos: AddressDTO[] = [];

    for (const entity of entities) {
      const dto = this.toDTO(entity);
      if (dto) {
        dtos.push(dto);
      }
    }

    return dtos;
  }

  toDTO(entity: AddressEntity): AddressDTO | null {
    if (!entity) {
      return null;
    }

    const dto = new AddressDTO();
    dto.id = entity.id;
    dto.state = entity.state;
    dto.pinCode = entity.pinCode;
    dto.area = entity.area;
    dto.city = entity.city;
    dto.country = entity.country;
    dto.type = entity.type;

    return dto;
  }
}
