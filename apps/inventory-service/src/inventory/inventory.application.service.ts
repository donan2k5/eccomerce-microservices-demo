import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import type { BaseEvent } from '@shared/events';

import { InventorySagaService } from '../saga/inventory-saga.service';
import {
  InventoryQueryService,
  InventoryTransactionManagerFactory
} from './inventory.persistence';

@Injectable()
export class InventoryApplicationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly inventorySaga: InventorySagaService,
    private readonly managerFactory: InventoryTransactionManagerFactory,
    private readonly queryService: InventoryQueryService
  ) {}

  async getInventory(productId: string) {
    return this.queryService.getInventory(productId);
  }

  async setInventory(productId: string, quantity: number) {
    return this.queryService.setInventory(productId, quantity);
  }

  async handleOrderCreated(event: BaseEvent) {
    return this.dataSource.transaction(async (manager) =>
      this.inventorySaga.handleOrderCreated(this.managerFactory.create(manager), event as never)
    );
  }

  async handlePaymentFailed(event: BaseEvent) {
    return this.dataSource.transaction(async (manager) =>
      this.inventorySaga.handlePaymentFailed(this.managerFactory.create(manager), event as never)
    );
  }
}
