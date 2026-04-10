import { Injectable } from '@nestjs/common';

import { EventType, type BaseEvent } from '@shared/events';

import { InventoryApplicationService } from '../inventory/inventory.application.service';

@Injectable()
export class InventoryEventsConsumer {
  constructor(private readonly inventoryApplicationService: InventoryApplicationService) {}

  async handle(event: BaseEvent): Promise<void> {
    switch (event.type) {
      case EventType.ORDER_CREATED:
        await this.inventoryApplicationService.handleOrderCreated(event);
        return;
      case EventType.PAYMENT_FAILED:
        await this.inventoryApplicationService.handlePaymentFailed(event);
        return;
      default:
        return;
    }
  }
}
