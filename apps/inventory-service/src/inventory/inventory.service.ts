import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';

import type { NewOutboxEntry } from '@shared/outbox/outbox.entity';

import type { InventoryEntity } from './inventory.entity';

@Injectable()
export class InventoryService {
  private readonly inventory = new Map<string, InventoryEntity>();
  private readonly outbox: NewOutboxEntry[] = [];

  async getInventory(productId: string): Promise<InventoryEntity> {
    const item = this.inventory.get(productId);
    if (!item) {
      throw new NotFoundException(`Inventory for product ${productId} not found`);
    }

    return item;
  }

  async setInventory(productId: string, quantity: number): Promise<InventoryEntity> {
    const item = {
      id: this.inventory.get(productId)?.id || randomUUID(),
      productId,
      quantity
    };
    this.inventory.set(productId, item);
    return item;
  }

  async lockInventoriesByProductIds(productIds: string[]): Promise<InventoryEntity[]> {
    return productIds.map((productId) =>
      this.inventory.get(productId) || {
        id: randomUUID(),
        productId,
        quantity: 0
      }
    );
  }

  async saveInventories(items: InventoryEntity[]): Promise<InventoryEntity[]> {
    for (const item of items) {
      this.inventory.set(item.productId, item);
    }

    return items;
  }

  async saveOutbox(entry: NewOutboxEntry): Promise<void> {
    this.outbox.push(entry);
  }
}
