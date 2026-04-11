import { EventType } from '@shared/events';
import { OutboxStatus } from '@shared/outbox/outbox.entity';
import { BadRequestException } from '@nestjs/common';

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

    const catalog = {
      getProductsByIds: jest.fn(async () => [
        {
          id: 'product-1',
          name: 'Keyboard',
          price: 10
        },
        {
          id: 'product-2',
          name: 'Mouse',
          price: 15
        }
      ])
    };
    const service = new CheckoutService(catalog as never, () => 'event-1');

    const result = await service.checkout(manager, {
      userId: 'user-1',
      items: [
        { productId: 'product-1', quantity: 2 },
        { productId: 'product-2', quantity: 1 }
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

  it('rejects an empty cart before creating the order', async () => {
    const manager = {
      createOrder: jest.fn(async () => {
        throw new Error('should not create order');
      }),
      saveOutbox: jest.fn(async () => undefined)
    };
    const catalog = {
      getProductsByIds: jest.fn(async () => [])
    };
    const service = new CheckoutService(catalog as never, () => 'event-2');

    await expect(
      service.checkout(manager, {
        userId: 'user-1',
        items: []
      })
    ).rejects.toThrow(new BadRequestException('Cart is empty'));
    expect(manager.createOrder).not.toHaveBeenCalled();
    expect(catalog.getProductsByIds).not.toHaveBeenCalled();
  });

  it('uses authoritative catalog pricing instead of client supplied values', async () => {
    const manager = {
      createOrder: jest.fn(async (input) => ({
        id: 'order-2',
        ...input
      })),
      saveOutbox: jest.fn(async (input) => input)
    };
    const catalog = {
      getProductsByIds: jest.fn(async () => [
        {
          id: 'product-1',
          name: 'Keyboard',
          price: 120
        }
      ])
    };
    const service = new CheckoutService(catalog as never, () => 'event-3');

    await service.checkout(manager, {
      userId: 'user-2',
      items: [{ productId: 'product-1', quantity: 2, price: 1, name: 'Tampered' } as never]
    });

    expect(manager.createOrder).toHaveBeenCalledWith({
      userId: 'user-2',
      items: [{ productId: 'product-1', quantity: 2, price: 120, name: 'Keyboard' }],
      total: 240,
      status: OrderStatus.PENDING
    });
  });
});
