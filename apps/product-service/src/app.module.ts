import { Module } from '@nestjs/common';

import { InMemoryProductsCache } from './products/products.cache';
import { ProductsController } from './products/products.controller';
import { InMemoryProductsRepository } from './products/products.repository';
import { ProductsService } from './products/products.service';

@Module({
  controllers: [ProductsController],
  providers: [
    InMemoryProductsRepository,
    InMemoryProductsCache,
    {
      provide: ProductsService,
      inject: [InMemoryProductsRepository, InMemoryProductsCache],
      useFactory: (
        repository: InMemoryProductsRepository,
        cache: InMemoryProductsCache
      ) => new ProductsService(repository, cache)
    }
  ]
})
export class AppModule {}
