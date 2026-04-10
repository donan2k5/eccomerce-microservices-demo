import { EventType, createDomainEvent } from '@shared/events';

import { PaymentEventsConsumer } from './payment-events.consumer';

describe('PaymentEventsConsumer', () => {
  it('routes INVENTORY_RESERVED to payment processing', async () => {
    const saga = {
      handleInventoryReserved: jest.fn(async () => undefined)
    };
    const paymentsService = {};
    const consumer = new PaymentEventsConsumer(saga as any, paymentsService as any);

    await consumer.handle(
      createDomainEvent({
        id: 'event-1',
        type: EventType.INVENTORY_RESERVED,
        aggregateId: 'order-1',
        payload: { orderId: 'order-1', items: [], total: 0 }
      })
    );

    expect(saga.handleInventoryReserved).toHaveBeenCalled();
  });
});
