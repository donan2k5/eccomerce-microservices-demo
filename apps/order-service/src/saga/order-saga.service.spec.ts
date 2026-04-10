import { EventType, createDomainEvent } from '@shared/events';

import { OrderStatus } from '../orders/order.entity';
import { OrderSagaService } from './order-saga.service';

describe('OrderSagaService', () => {
  it('cancels the order when inventory reservation fails', async () => {
    const repository = {
      updateStatus: jest.fn(async () => undefined)
    };
    const service = new OrderSagaService();

    await service.handleInventoryReservationFailed(
      repository,
      createDomainEvent({
        id: 'event-1',
        type: EventType.INVENTORY_RESERVATION_FAILED,
        aggregateId: 'order-1',
        payload: { orderId: 'order-1', reason: 'Insufficient stock' }
      })
    );

    expect(repository.updateStatus).toHaveBeenCalledWith('order-1', OrderStatus.CANCELLED);
  });

  it('confirms the order when payment completes', async () => {
    const repository = {
      updateStatus: jest.fn(async () => undefined)
    };
    const service = new OrderSagaService();

    await service.handlePaymentCompleted(
      repository,
      createDomainEvent({
        id: 'event-2',
        type: EventType.PAYMENT_COMPLETED,
        aggregateId: 'payment-1',
        payload: { orderId: 'order-2', paymentId: 'payment-1' }
      })
    );

    expect(repository.updateStatus).toHaveBeenCalledWith('order-2', OrderStatus.CONFIRMED);
  });

  it('cancels the order when payment fails', async () => {
    const repository = {
      updateStatus: jest.fn(async () => undefined)
    };
    const service = new OrderSagaService();

    await service.handlePaymentFailed(
      repository,
      createDomainEvent({
        id: 'event-3',
        type: EventType.PAYMENT_FAILED,
        aggregateId: 'payment-2',
        payload: { orderId: 'order-3', paymentId: 'payment-2' }
      })
    );

    expect(repository.updateStatus).toHaveBeenCalledWith('order-3', OrderStatus.CANCELLED);
  });
});
