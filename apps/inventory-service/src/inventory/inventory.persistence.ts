import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';

import type { NewOutboxEntry } from '@shared/outbox/outbox.entity';
import { OutboxEntity } from '@shared/outbox/outbox.entity';

import { InventoryEntity } from './inventory.entity';

@Injectable()
export class InventoryQueryService {
  constructor(
    @InjectRepository(InventoryEntity)
    private readonly inventoryRepository: Repository<InventoryEntity>
  ) {}

  async getInventory(productId: string): Promise<InventoryEntity> {
    const item = await this.inventoryRepository.findOne({
      where: { productId }
    });

    if (!item) {
      throw new NotFoundException(`Inventory for product ${productId} not found`);
    }

    return item;
  }

  async setInventory(productId: string, quantity: number): Promise<InventoryEntity> {
    const existing = await this.inventoryRepository.findOne({
      where: { productId }
    });

    const item = this.inventoryRepository.create({
      id: existing?.id,
      productId,
      quantity
    });

    return this.inventoryRepository.save(item);
  }
}

export class InventoryTransactionManager {
  constructor(private readonly manager: EntityManager) {}

  async lockInventoriesByProductIds(productIds: string[]): Promise<InventoryEntity[]> {
    if (productIds.length === 0) {
      return [];
    }

    return this.manager
      .getRepository(InventoryEntity)
      .createQueryBuilder('inventory')
      .setLock('pessimistic_write')
      .where('inventory.productId IN (:...productIds)', { productIds })
      .getMany();
  }

  async saveInventories(items: InventoryEntity[]): Promise<InventoryEntity[]> {
    return this.manager.getRepository(InventoryEntity).save(items);
  }

  async saveOutbox(entry: NewOutboxEntry): Promise<OutboxEntity> {
    const repository = this.manager.getRepository(OutboxEntity);
    return repository.save(repository.create(entry));
  }
}

@Injectable()
export class InventoryTransactionManagerFactory {
  create(manager: EntityManager): InventoryTransactionManager {
    return new InventoryTransactionManager(manager);
  }
}
