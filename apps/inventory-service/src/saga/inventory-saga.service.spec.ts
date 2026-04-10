import { EventType, createDomainEvent } from '@shared/events';

import { InventorySagaService } from './inventory-saga.service';

describe('InventorySagaService', () => {
  it('publishes INVENTORY_RESERVATION_FAILED when stock is insufficient', async () => {
    const inventories = [{ id: 'inv-1', productId: 'product-1', quantity: 1 }];
    const manager = {
      lockInventoriesByProductIds: jest.fn(async () => inventories),
      saveInventories: jest.fn(async () => inventories),
      saveOutbox: jest.fn(async (input) => input)
    };

    const service = new InventorySagaService(() => 'event-fail');

    await service.handleOrderCreated(
      manager,
      createDomainEvent({
        id: 'order-created-1',
        type: EventType.ORDER_CREATED,
        aggregateId: 'order-1',
        payload: {
          orderId: 'order-1',
          items: [{ productId: 'product-1', quantity: 2, price: 12, name: 'SSD' }],
          total: 24
        }
      })
    );

    expect(inventories[0].quantity).toBe(1);
    expect(manager.saveInventories).not.toHaveBeenCalled();
    expect(manager.saveOutbox).toHaveBeenCalledWith(
      expect.objectContaining({
        aggregateType: 'Inventory',
        aggregateId: 'order-1',
        eventType: EventType.INVENTORY_RESERVATION_FAILED,
        payload: expect.objectContaining({
          type: EventType.INVENTORY_RESERVATION_FAILED,
          payload: {
            orderId: 'order-1',
            reason: 'Insufficient stock',
            items: [{ productId: 'product-1', quantity: 2, price: 12, name: 'SSD' }]
          }
        })
      })
    );
  });

  it('reserves inventory and publishes INVENTORY_RESERVED when stock is available', async () => {
    const inventories = [{ id: 'inv-1', productId: 'product-1', quantity: 5 }];
    const manager = {
      lockInventoriesByProductIds: jest.fn(async () => inventories),
      saveInventories: jest.fn(async (updated) => updated),
      saveOutbox: jest.fn(async (input) => input)
    };

    const service = new InventorySagaService(() => 'event-reserved');

    await service.handleOrderCreated(
      manager,
      createDomainEvent({
        id: 'order-created-2',
        type: EventType.ORDER_CREATED,
        aggregateId: 'order-2',
        payload: {
          orderId: 'order-2',
          items: [{ productId: 'product-1', quantity: 3, price: 12, name: 'SSD' }],
          total: 36
        }
      })
    );

    expect(inventories[0].quantity).toBe(2);
    expect(manager.saveInventories).toHaveBeenCalledWith(inventories);
    expect(manager.saveOutbox).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: EventType.INVENTORY_RESERVED,
        payload: expect.objectContaining({
          payload: {
            orderId: 'order-2',
            items: [{ productId: 'product-1', quantity: 3, price: 12, name: 'SSD' }],
            total: 36
          }
        })
      })
    );
  });

  it('releases stock and publishes INVENTORY_RELEASED when payment fails', async () => {
    const inventories = [{ id: 'inv-1', productId: 'product-1', quantity: 2 }];
    const manager = {
      lockInventoriesByProductIds: jest.fn(async () => inventories),
      saveInventories: jest.fn(async (updated) => updated),
      saveOutbox: jest.fn(async (input) => input)
    };

    const service = new InventorySagaService(() => 'event-released');

    await service.handlePaymentFailed(
      manager,
      createDomainEvent({
        id: 'payment-failed-1',
        type: EventType.PAYMENT_FAILED,
        aggregateId: 'order-3',
        payload: {
          orderId: 'order-3',
          items: [{ productId: 'product-1', quantity: 2, price: 12, name: 'SSD' }]
        }
      })
    );

    expect(inventories[0].quantity).toBe(4);
    expect(manager.saveInventories).toHaveBeenCalledWith(inventories);
    expect(manager.saveOutbox).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: EventType.INVENTORY_RELEASED
      })
    );
  });
});
