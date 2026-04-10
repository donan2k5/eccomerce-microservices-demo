import { Injectable } from '@nestjs/common';

import { EventType, type BaseEvent } from '@shared/events';

import { InventoryService } from '../inventory/inventory.service';
import { InventorySagaService } from '../saga/inventory-saga.service';

@Injectable()
export class InventoryEventsConsumer {
  constructor(
    private readonly inventorySaga: InventorySagaService,
    private readonly inventoryService: InventoryService
  ) {}

  async handle(event: BaseEvent): Promise<void> {
    switch (event.type) {
      case EventType.ORDER_CREATED:
        await this.inventorySaga.handleOrderCreated(this.inventoryService, event as never);
        return;
      case EventType.PAYMENT_FAILED:
        await this.inventorySaga.handlePaymentFailed(this.inventoryService, event as never);
        return;
      default:
        return;
    }
  }
}
