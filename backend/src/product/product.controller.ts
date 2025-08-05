import {
  Controller,
  Body,
  Get,
  Post,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Query,
} from '@nestjs/common';
import { ProductService } from '@product/product.service';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductResponseDto,
} from '@product/dto/product.dto';
import { ProductMapper } from '@product/mapper/product.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';
import { SetMetadata } from '@nestjs/common';
import { BadRequestHTTPException } from '@shared/error/error';
import { Public } from '@auth/decorators/public.decorator';

const AllowUnauthorizedRequest = () =>
  SetMetadata('allowUnauthorizedRequest', true);
const AllowWithoutOrganisationIdHeaderRequest = () =>
  SetMetadata('allowWithoutOrganisationIdHeaderRequest', true);

@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addProduct(
    @Body() Product: CreateProductDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<ProductResponseDto> {
    const productEntity = await this.productService.addProduct(
      ProductMapper.toCreateProduct(Product, currentUser.idUser),
    );

    return ProductMapper.toProductResponse(productEntity);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllProduct(): Promise<ProductResponseDto[]> {
    const Product = await this.productService.getAllProduct();

    return Product.map((item) => ProductMapper.toProductResponse(item));
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async updateProduct(
    @Param('id') id: string,
    @Body() reqBody: UpdateProductDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<ProductResponseDto> {
    const Product = await this.productService.updateProduct(
      id,
      ProductMapper.toUpdateProductEntity(reqBody, currentUser.idUser),
    );

    return ProductMapper.toProductResponse(Product);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProductId(@Param() id: string): Promise<void> {
    this.productService.deleteProduct(id);
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @Get('admin/approve')
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  async approveUser(
    @Query('productId') productId: string,
    @Query('action') action: string,
  ): Promise<string> {
    if (!productId || !['approve', 'reject'].includes(action)) {
      throw BadRequestHTTPException('Invalid parameters');
    }

    return this.productService.setProductApprovalStatus(productId, action);
  }
}
