import { CreateProductDto, UpdateProductDto } from '@product/dto/product.dto';
import {
  CreateProductEntity,
  ProductEntity,
  UpdateProductEntity,
} from '@product/entity/product.entity';
import * as moment from 'moment';

export class ProductMapper {
  static toCreateProduct(
    product: CreateProductDto,
    customerId: string,
  ): CreateProductEntity {
    return {
      ...product,
      createdBy: customerId,
      createdDate: new Date(),
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toUpdateProductEntity(
    product: UpdateProductDto,
    customerId: string,
  ): UpdateProductEntity {
    return {
      ...product,
      updatedBy: customerId,
      updatedDate: new Date(),
    };
  }

  static toProductResponse(product: ProductEntity) {
    return {
      productId: product.id,
      //categoryId: product.categoryId,
      subCategoryId: product.subCategoryId,
      //subCategoryName: product.subCategoryName,
      name: product.name,
      units: product.unit,
      createdBy: product.createdBy,
      updatedBy: product.updatedBy,
      createdDate: product.createdDate,
      properties: product.properties,

      updatedDate: product.updatedDate,
    };
  }

  static toProductTemplateData(
    product: ProductEntity,
    createdBy: string,
    subCategoryName: string,
    approveLink: string,
    rejectLink: string,
  ) {
    return {
      subCategoryName,
      name: product.name,
      unit: product.unit,
      createdBy: createdBy,
      createdDate: moment(product.createdDate).format('DD-MM-YYYY HH:mm:ss'),
      properties: product?.properties
        ? product.properties
        : 'properties not avilable',
      approveLink,
      rejectLink,
    };
  }
}
