import { EventType, createDomainEvent } from '@shared/events';

import { PaymentStatus } from '../payments/payment.entity';
import { PaymentSagaService } from './payment-saga.service';

describe('PaymentSagaService', () => {
  it('publishes PAYMENT_COMPLETED when the processor succeeds', async () => {
    const manager = {
      createPayment: jest.fn(async (input) => ({ id: 'payment-1', ...input })),
      saveOutbox: jest.fn(async (input) => input)
    };

    const service = new PaymentSagaService(() => true, () => 'event-success');

    await service.handleInventoryReserved(
      manager,
      createDomainEvent({
        id: 'inventory-reserved-1',
        type: EventType.INVENTORY_RESERVED,
        aggregateId: 'order-1',
        payload: {
          orderId: 'order-1',
          items: [{ productId: 'product-1', quantity: 1, price: 49, name: 'Headset' }],
          total: 49
        }
      })
    );

    expect(manager.createPayment).toHaveBeenCalledWith({
      orderId: 'order-1',
      amount: 49,
      status: PaymentStatus.COMPLETED
    });
    expect(manager.saveOutbox).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: EventType.PAYMENT_COMPLETED,
        payload: expect.objectContaining({
          payload: {
            orderId: 'order-1',
            paymentId: 'payment-1',
            items: [{ productId: 'product-1', quantity: 1, price: 49, name: 'Headset' }]
          }
        })
      })
    );
  });

  it('publishes PAYMENT_FAILED when the processor fails', async () => {
    const manager = {
      createPayment: jest.fn(async (input) => ({ id: 'payment-2', ...input })),
      saveOutbox: jest.fn(async (input) => input)
    };

    const service = new PaymentSagaService(() => false, () => 'event-failed');

    await service.handleInventoryReserved(
      manager,
      createDomainEvent({
        id: 'inventory-reserved-2',
        type: EventType.INVENTORY_RESERVED,
        aggregateId: 'order-2',
        payload: {
          orderId: 'order-2',
          items: [{ productId: 'product-2', quantity: 1, price: 99, name: 'Monitor' }],
          total: 99
        }
      })
    );

    expect(manager.createPayment).toHaveBeenCalledWith({
      orderId: 'order-2',
      amount: 99,
      status: PaymentStatus.FAILED
    });
    expect(manager.saveOutbox).toHaveBeenCalledWith(
      expect.objectContaining({
        eventType: EventType.PAYMENT_FAILED
      })
    );
  });
});
