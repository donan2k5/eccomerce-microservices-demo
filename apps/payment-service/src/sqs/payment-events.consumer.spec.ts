import { EventType, createDomainEvent } from '@shared/events';

import { PaymentEventsConsumer } from './payment-events.consumer';

describe('PaymentEventsConsumer', () => {
  it('routes INVENTORY_RESERVED to payment processing', async () => {
    const applicationService = {
      handleInventoryReserved: jest.fn(async () => undefined)
    };
    const consumer = new PaymentEventsConsumer(applicationService as any);

    await consumer.handle(
      createDomainEvent({
        id: 'event-1',
        type: EventType.INVENTORY_RESERVED,
        aggregateId: 'order-1',
        payload: { orderId: 'order-1', items: [], total: 0 }
      })
    );

    expect(applicationService.handleInventoryReserved).toHaveBeenCalled();
  });
});
