import { EventType, createDomainEvent, type BaseEvent } from '@shared/events';
import { OutboxStatus, type NewOutboxEntry } from '@shared/outbox/outbox.entity';

export interface InventoryItem {
  id: string;
  productId: string;
  quantity: number;
}

export interface OrderLine {
  productId: string;
  quantity: number;
  price: number;
  name: string;
}

export interface InventoryManager {
  lockInventoriesByProductIds(productIds: string[]): Promise<InventoryItem[]>;
  saveInventories(items: InventoryItem[]): Promise<InventoryItem[]>;
  saveOutbox(entry: NewOutboxEntry): Promise<unknown>;
}

interface OrderCreatedPayload {
  orderId: string;
  items: OrderLine[];
  total: number;
}

interface PaymentFailedPayload {
  orderId: string;
  items: OrderLine[];
}

export class InventorySagaService {
  constructor(private readonly createEventId: () => string) {}

  async handleOrderCreated(
    manager: InventoryManager,
    event: BaseEvent<OrderCreatedPayload>
  ): Promise<void> {
    const inventories = await manager.lockInventoriesByProductIds(
      event.payload.items.map((item) => item.productId)
    );
    const inventoryByProductId = new Map(inventories.map((item) => [item.productId, item]));

    for (const item of event.payload.items) {
      const inventory = inventoryByProductId.get(item.productId);

      if (!inventory || inventory.quantity < item.quantity) {
        await manager.saveOutbox(
          this.createOutboxEntry(
            event.payload.orderId,
            EventType.INVENTORY_RESERVATION_FAILED,
            {
              orderId: event.payload.orderId,
              reason: 'Insufficient stock',
              items: event.payload.items
            }
          )
        );
        return;
      }
    }

    for (const item of event.payload.items) {
      const inventory = inventoryByProductId.get(item.productId);

      if (!inventory) {
        continue;
      }

      inventory.quantity -= item.quantity;
    }

    await manager.saveInventories(inventories);
    await manager.saveOutbox(
      this.createOutboxEntry(event.payload.orderId, EventType.INVENTORY_RESERVED, {
        orderId: event.payload.orderId,
        items: event.payload.items,
        total: event.payload.total
      })
    );
  }

  async handlePaymentFailed(
    manager: InventoryManager,
    event: BaseEvent<PaymentFailedPayload>
  ): Promise<void> {
    const inventories = await manager.lockInventoriesByProductIds(
      event.payload.items.map((item) => item.productId)
    );
    const inventoryByProductId = new Map(inventories.map((item) => [item.productId, item]));

    for (const item of event.payload.items) {
      const inventory = inventoryByProductId.get(item.productId);

      if (!inventory) {
        continue;
      }

      inventory.quantity += item.quantity;
    }

    await manager.saveInventories(inventories);
    await manager.saveOutbox(
      this.createOutboxEntry(event.payload.orderId, EventType.INVENTORY_RELEASED, {
        orderId: event.payload.orderId,
        items: event.payload.items
      })
    );
  }

  private createOutboxEntry(
    aggregateId: string,
    eventType: EventType,
    payload: Record<string, unknown>
  ): NewOutboxEntry {
    const eventId = this.createEventId();

    return {
      aggregateType: 'Inventory',
      aggregateId,
      eventId,
      eventType,
      status: OutboxStatus.PENDING,
      payload: createDomainEvent({
        id: eventId,
        type: eventType,
        aggregateId,
        payload
      })
    };
  }
}
