import { EventType, createDomainEvent } from '@shared/events';

import { OrderEventsConsumer } from './order-events.consumer';

describe('OrderEventsConsumer', () => {
  it('routes payment completed events to the confirm handler', async () => {
    const saga = {
      handleInventoryReservationFailed: jest.fn(async () => undefined),
      handlePaymentCompleted: jest.fn(async () => undefined),
      handlePaymentFailed: jest.fn(async () => undefined)
    };
    const repository = {
      updateStatus: jest.fn(async () => undefined)
    };
    const consumer = new OrderEventsConsumer(saga as any, repository as any);

    await consumer.handle(
      createDomainEvent({
        id: 'event-1',
        type: EventType.PAYMENT_COMPLETED,
        aggregateId: 'payment-1',
        payload: { orderId: 'order-1' }
      })
    );

    expect(saga.handlePaymentCompleted).toHaveBeenCalled();
  });

  it('routes payment failed events to the cancel handler', async () => {
    const saga = {
      handleInventoryReservationFailed: jest.fn(async () => undefined),
      handlePaymentCompleted: jest.fn(async () => undefined),
      handlePaymentFailed: jest.fn(async () => undefined)
    };
    const repository = {
      updateStatus: jest.fn(async () => undefined)
    };
    const consumer = new OrderEventsConsumer(saga as any, repository as any);

    await consumer.handle(
      createDomainEvent({
        id: 'event-2',
        type: EventType.PAYMENT_FAILED,
        aggregateId: 'payment-2',
        payload: { orderId: 'order-2' }
      })
    );

    expect(saga.handlePaymentFailed).toHaveBeenCalled();
  });
});
