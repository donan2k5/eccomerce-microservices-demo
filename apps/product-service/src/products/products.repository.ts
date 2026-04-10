import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';

import type { ProductEntity } from './product.entity';

@Injectable()
export class InMemoryProductsRepository {
  private readonly products = new Map<string, ProductEntity>();

  async findAll(): Promise<ProductEntity[]> {
    return Array.from(this.products.values());
  }

  async findById(id: string): Promise<ProductEntity | null> {
    return this.products.get(id) || null;
  }

  async create(input: Omit<ProductEntity, 'id' | 'createdAt'>): Promise<ProductEntity> {
    const product: ProductEntity = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      ...input
    };
    this.products.set(product.id, product);
    return product;
  }
}
