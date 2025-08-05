import { Module } from '@nestjs/common';
import { ProductController } from '@product/product.controller';
import { ProductService } from '@product/product.service';
import { ProductRepo } from '@product/repo/product.repo';
import { UsersModule } from '@user/user.module';

@Module({
  imports: [UsersModule],
  controllers: [ProductController],
  providers: [ProductService, ProductRepo],
  exports: [ProductService, ProductRepo],
})
export class ProductModule {}
