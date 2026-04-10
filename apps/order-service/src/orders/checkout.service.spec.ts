import { EventType } from '@shared/events';
import { OutboxStatus } from '@shared/outbox/outbox.entity';

import { CheckoutService } from './checkout.service';
import { OrderStatus } from './order.entity';

describe('CheckoutService', () => {
  it('creates a pending order and ORDER_CREATED outbox entry atomically', async () => {
    const manager = {
      createOrder: jest.fn(async (input) => ({
        id: 'order-1',
        ...input
      })),
      saveOutbox: jest.fn(async (input) => input)
    };

    const service = new CheckoutService(() => 'event-1');

    const result = await service.checkout(manager, {
      userId: 'user-1',
      items: [
        { productId: 'product-1', quantity: 2, price: 10, name: 'Keyboard' },
        { productId: 'product-2', quantity: 1, price: 15, name: 'Mouse' }
      ]
    });

    expect(manager.createOrder).toHaveBeenCalledWith({
      userId: 'user-1',
      items: [
        { productId: 'product-1', quantity: 2, price: 10, name: 'Keyboard' },
        { productId: 'product-2', quantity: 1, price: 15, name: 'Mouse' }
      ],
      total: 35,
      status: OrderStatus.PENDING
    });
    expect(manager.saveOutbox).toHaveBeenCalledWith({
      aggregateType: 'Order',
      aggregateId: 'order-1',
      eventId: 'event-1',
      eventType: EventType.ORDER_CREATED,
      status: OutboxStatus.PENDING,
      payload: expect.objectContaining({
        id: 'event-1',
        type: EventType.ORDER_CREATED,
        aggregateId: 'order-1',
        timestamp: expect.any(String),
        payload: {
          orderId: 'order-1',
          userId: 'user-1',
          items: [
            { productId: 'product-1', quantity: 2, price: 10, name: 'Keyboard' },
            { productId: 'product-2', quantity: 1, price: 15, name: 'Mouse' }
          ],
          total: 35
        }
      })
    });
    expect(result).toEqual({
      orderId: 'order-1',
      status: OrderStatus.PENDING,
      message: 'Order processing'
    });
  });
});
