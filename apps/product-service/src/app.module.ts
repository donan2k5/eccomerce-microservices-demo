import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { createTypeOrmOptions } from '@shared';

import { ProductsController } from './products/products.controller';
import { ProductEntity } from './products/product.entity';
import { ProductsRedisCache } from './products/products.redis-cache';
import { ProductsRepository } from './products/products.repository';
import { ProductsService } from './products/products.service';

@Module({
  imports: [
    TypeOrmModule.forRoot(createTypeOrmOptions('products_db', [ProductEntity])),
    TypeOrmModule.forFeature([ProductEntity])
  ],
  controllers: [ProductsController],
  providers: [
    ProductsRepository,
    ProductsRedisCache,
    {
      provide: ProductsService,
      inject: [ProductsRepository, ProductsRedisCache],
      useFactory: (repository: ProductsRepository, cache: ProductsRedisCache) =>
        new ProductsService(repository, cache)
    }
  ]
})
export class AppModule {}
