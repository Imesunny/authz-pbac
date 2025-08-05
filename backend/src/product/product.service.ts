import { Injectable } from '@nestjs/common';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import {
  ProductEntity,
  CreateProductEntity,
  UpdateProductEntity,
} from '@product/entity/product.entity';
import { ProductRepo } from '@product/repo/product.repo';
import { SesClient } from '@external/ses/ses.client';
import { ProductMapper } from '@product/mapper/product.mapper';
import { UserService } from '@user/user.service';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class ProductService {
  private readonly logger = new LoggerService(ProductService.name);

  constructor(
    private productRepo: ProductRepo,
    private readonly configService: ConfigurationService,
    private readonly sesClient: SesClient,
    private readonly userService: UserService,
  ) {}

  async addProduct(Product: CreateProductEntity): Promise<ProductEntity> {
    const product = await this.productRepo.createProduct(Product);

    this.sendEmailToAdmin(product);
    return product;
  }

  async getAllProduct(): Promise<ProductEntity[]> {
    return this.productRepo.getAllProduct();
  }

  async getInventoryByProductIds(
    productIds: string[],
  ): Promise<ProductEntity[]> {
    return await this.productRepo.getProductsByIds(productIds);
  }

  async updateProduct(
    id: string,
    Product: UpdateProductEntity,
  ): Promise<ProductEntity> {
    return this.productRepo.updateProduct(id, Product);
  }

  async deleteProduct(id: string): Promise<void> {
    this.productRepo.deleteProduct(id);
  }

  async sendEmailToAdmin(product: ProductEntity): Promise<void> {
    const url = this.configService.server().url;
    const approveLink = `${url}/products/admin/approve?productId=${product.id}&action=approve`;
    const rejectLink = `${url}/products/admin/approve?productId=${product.id}&action=reject`;
    const subCategory = await this.productRepo.getSubcategory(
      product.subCategoryId,
    );
    const Username = await this.userService.getUserName(product.createdBy);

    const templateData = ProductMapper.toProductTemplateData(
      product,
      Username,
      subCategory.name,
      approveLink,
      rejectLink,
    );

    await this.sesClient.sendTemplateEmail(
      this.configService.ses().email.dlEmail,
      this.configService.ses().template.productApproval,
      templateData,
    );
  }

  async setProductApprovalStatus(id: string, action: string): Promise<string> {
    const isVerified = action === 'approve';
    try {
      await this.productRepo.updateProduct(id, { isAdminApproved: isVerified });
      return 'OK';
    } catch (error) {
      this.logger.Error('Error updating product:', error);
      return 'priduct update failed';
    }
  }
}
