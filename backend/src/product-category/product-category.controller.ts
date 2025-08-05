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
} from '@nestjs/common';
import { ProductCategoryService } from '@product-category/product-category.service';
import {
  CreateProductCategoryDto,
  UpdateProductCategoryDto,
  ProductCategoryResponseDto,
  CreateProductSubCategoryDto,
  ProductSubCategoryResponseDto,
} from '@product-category/dto/product-category.dto';
import { ProductCategoryMapper } from '@product-category/mapper/product-category.mapper';
import { CurrentUser } from '@shared/userContext/user.decorator';
import { ReqUser } from '@auth/dto/login.auth.dto';

@Controller('product-categories')
export class ProductCategoryController {
  constructor(private readonly productCatService: ProductCategoryService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addProductCategory(
    @Body() productCategory: CreateProductCategoryDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<ProductCategoryResponseDto> {
    const productCategoryEntity =
      await this.productCatService.addProductCategory(
        ProductCategoryMapper.toCreateProductCategory(
          productCategory,
          currentUser.idUser,
        ),
      );

    return ProductCategoryMapper.toProductCategoryResponse(
      productCategoryEntity,
    );
  }

  @Post(':productCategoryId/sub-category')
  @HttpCode(HttpStatus.CREATED)
  async addProductSubCategory(
    @Body() productSubCategory: CreateProductSubCategoryDto,
    @Param('productCategoryId') productCategoryId: string,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<ProductSubCategoryResponseDto> {
    const productSubCategoryEntity =
      await this.productCatService.addProductSubCategory(
        ProductCategoryMapper.toCreateProductSubCategory(
          productSubCategory,
          currentUser.idUser,
          productCategoryId,
        ),
      );

    return ProductCategoryMapper.toProductSubCategoryResponse(
      productSubCategoryEntity,
    );
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllProductCategory(): Promise<ProductCategoryResponseDto[]> {
    const productCategory =
      await this.productCatService.getAllProductCategory();

    return productCategory.map((item) =>
      ProductCategoryMapper.toProductCategoryResponse(item),
    );
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async updateProductCategory(
    @Param('id') id: string,
    @Body() reqBody: UpdateProductCategoryDto,
    @CurrentUser() currentUser: ReqUser,
  ): Promise<ProductCategoryResponseDto> {
    const productCategory = await this.productCatService.updateProductCategory(
      id,
      ProductCategoryMapper.toUpdateProductCategory(
        reqBody,
        currentUser.idUser,
      ),
    );

    return ProductCategoryMapper.toProductCategoryResponse(productCategory);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProductCategory(@Param() id: string): Promise<void> {
    this.productCatService.deleteProductCategory(id);
  }
}
