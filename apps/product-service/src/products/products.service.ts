import { Injectable, NotFoundException } from '@nestjs/common';

import type { ProductEntity } from './product.entity';

export interface ProductsRepositoryPort {
  findAll(): Promise<ProductEntity[]>;
  findById(id: string): Promise<ProductEntity | null>;
  create(input: Omit<ProductEntity, 'id' | 'createdAt'>): Promise<ProductEntity>;
}

export interface CachePort {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
}

@Injectable()
export class ProductsService {
  constructor(
    private readonly repository: ProductsRepositoryPort,
    private readonly cache: CachePort
  ) {}

  async getProducts(): Promise<ProductEntity[]> {
    const cacheKey = 'products:all';
    const cached = await this.cache.get<ProductEntity[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const products = await this.repository.findAll();
    await this.cache.set(cacheKey, products, 3600);
    return products;
  }

  async getProductById(id: string): Promise<ProductEntity> {
    const cacheKey = `products:${id}`;
    const cached = await this.cache.get<ProductEntity>(cacheKey);
    if (cached) {
      return cached;
    }

    const product = await this.repository.findById(id);
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }

    await this.cache.set(cacheKey, product, 3600);
    return product;
  }

  async createProduct(input: Omit<ProductEntity, 'id' | 'createdAt'>): Promise<ProductEntity> {
    const product = await this.repository.create(input);
    await this.cache.del('products:all');
    return product;
  }
}
