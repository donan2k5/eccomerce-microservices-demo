import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProductEntity } from './product.entity';

@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productsRepository: Repository<ProductEntity>
  ) {}

  async findAll(): Promise<ProductEntity[]> {
    return this.productsRepository.find({
      order: { createdAt: 'DESC' }
    });
  }

  async findById(id: string): Promise<ProductEntity | null> {
    return this.productsRepository.findOne({
      where: { id }
    });
  }

  async create(input: Omit<ProductEntity, 'id' | 'createdAt'>): Promise<ProductEntity> {
    return this.productsRepository.save(this.productsRepository.create(input));
  }
}
