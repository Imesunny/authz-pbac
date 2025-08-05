import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { SubCategoryService } from '@product-category/sub-category/sub-category.service';
import { ProductSubCategoryResponseDto } from '@product-category/dto/product-category.dto';
import { ProductCategoryMapper } from '@product-category/mapper/product-category.mapper';

@Controller('products/sub-category')
export class SubCategoryController {
  constructor(private readonly subCatService: SubCategoryService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllSubCategory(): Promise<ProductSubCategoryResponseDto[]> {
    const subCat = await this.subCatService.getAllSubCategory();

    return subCat.map((sub) =>
      ProductCategoryMapper.toProductSubCategoryResponse(sub),
    );
  }
}
