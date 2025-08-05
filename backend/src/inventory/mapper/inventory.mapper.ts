import {
  CreateInventoryDTO,
  UpdateInventoryDto,
} from '@inventory/dto/inventory.dto';
import { ProductMapper } from '@product/mapper/product.mapper';
import {
  CreateInventoryEntity,
  InventoryEntity,
  UpdateInventoryEntity,
} from '@inventory/entity/inventory.entity';
import { ProductEntity } from '@product/entity/product.entity';
import { RequestContext } from '@shared/context/context.request';
import { Injectable } from '@nestjs/common';

@Injectable()
export class InventoryMapper {
  constructor(private readonly context: RequestContext) {}

  static toUpdateInventoryEntity(
    inventory: UpdateInventoryDto,
    customerId: string,
  ): UpdateInventoryEntity {
    return {
      ...inventory,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toInventoryResponse(inventory: InventoryEntity) {
    return {
      inventoryId: inventory.id,
      productId: inventory.productId,
      name: inventory?.name
        ? inventory.name
        : (inventory.product?.name as string),
      // subCategoryName: inventory.subCategoryName,
      prduct: inventory.product
        ? ProductMapper.toProductResponse(inventory.product as ProductEntity)
        : null,
      farmId: inventory.farmId,
      description: inventory.description,
      provider: inventory.provider,
      quantity: inventory.quantity,
      cost: inventory.cost,
      time: inventory.time,
      unit: inventory?.unit ? inventory?.unit : inventory.product?.unit,
      used: inventory?.used ? inventory.used : 0,
      wastage: inventory?.wastage ? inventory.wastage : 0,
      createdBy: inventory.createdBy,
      updatedBy: inventory.updatedBy,
      createdDate: inventory.createdDate,
      updatedDate: inventory.updatedDate,
      organisationId: inventory.organisationId,
      files: inventory.files,
    };
  }

  toCreateInventory(inventory: CreateInventoryDTO): CreateInventoryEntity {
    return {
      ...inventory,
      files: [],
      organisationId: this.context.getOrganisationId(),
      createdBy: this.context.getUserId(),
      createdDate: new Date(),
      updatedBy: this.context.getUserId(),
      updatedDate: new Date(),
    };
  }
}
