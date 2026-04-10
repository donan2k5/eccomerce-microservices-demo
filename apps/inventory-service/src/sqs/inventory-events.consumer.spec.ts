import { EventType, createDomainEvent } from '@shared/events';

import { InventoryEventsConsumer } from './inventory-events.consumer';

describe('InventoryEventsConsumer', () => {
  it('routes ORDER_CREATED to reserve inventory', async () => {
    const saga = {
      handleOrderCreated: jest.fn(async () => undefined),
      handlePaymentFailed: jest.fn(async () => undefined)
    };
    const inventoryService = {};
    const consumer = new InventoryEventsConsumer(saga as any, inventoryService as any);

    await consumer.handle(
      createDomainEvent({
        id: 'event-1',
        type: EventType.ORDER_CREATED,
        aggregateId: 'order-1',
        payload: { orderId: 'order-1', items: [], total: 0 }
      })
    );

    expect(saga.handleOrderCreated).toHaveBeenCalled();
  });

  it('routes PAYMENT_FAILED to release inventory', async () => {
    const saga = {
      handleOrderCreated: jest.fn(async () => undefined),
      handlePaymentFailed: jest.fn(async () => undefined)
    };
    const inventoryService = {};
    const consumer = new InventoryEventsConsumer(saga as any, inventoryService as any);

    await consumer.handle(
      createDomainEvent({
        id: 'event-2',
        type: EventType.PAYMENT_FAILED,
        aggregateId: 'payment-1',
        payload: { orderId: 'order-1', items: [] }
      })
    );

    expect(saga.handlePaymentFailed).toHaveBeenCalled();
  });
});
