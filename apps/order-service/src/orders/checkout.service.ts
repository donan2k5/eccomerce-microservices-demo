import { BadRequestException } from '@nestjs/common';

import { EventType, createDomainEvent } from '@shared/events';
import { OutboxStatus, type NewOutboxEntry } from '@shared/outbox/outbox.entity';

import { OrderStatus, type CartItem, type OrderRecord } from './order.entity';

export interface RequestedCartItem {
  productId: string;
  quantity: number;
}

export interface CheckoutInput {
  userId: string;
  items: RequestedCartItem[];
}

export interface CheckoutManager {
  createOrder(input: Omit<OrderRecord, 'id' | 'createdAt'>): Promise<OrderRecord>;
  saveOutbox(input: NewOutboxEntry): Promise<unknown>;
}

export interface CheckoutCatalogPort {
  getProductsByIds(
    productIds: string[]
  ): Promise<Array<{ id: string; name: string; price: number }>>;
}

export class CheckoutService {
  constructor(
    private readonly catalog: CheckoutCatalogPort,
    private readonly createEventId: () => string
  ) {}

  async checkout(
    manager: CheckoutManager,
    input: CheckoutInput
  ): Promise<{ orderId: string; status: OrderStatus; message: string }> {
    const items = await this.resolveItems(input.items);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await manager.createOrder({
      userId: input.userId,
      items,
      total,
      status: OrderStatus.PENDING
    });

    const eventId = this.createEventId();

    await manager.saveOutbox({
      aggregateType: 'Order',
      aggregateId: order.id,
      eventId,
      eventType: EventType.ORDER_CREATED,
      status: OutboxStatus.PENDING,
      payload: createDomainEvent({
        id: eventId,
        type: EventType.ORDER_CREATED,
        aggregateId: order.id,
        payload: {
          orderId: order.id,
          userId: input.userId,
          items,
          total
        }
      })
    });

    return {
      orderId: order.id,
      status: order.status,
      message: 'Order processing'
    };
  }

  private async resolveItems(requestedItems: RequestedCartItem[]): Promise<CartItem[]> {
    if (requestedItems.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    const quantityByProductId = new Map<string, number>();

    for (const item of requestedItems) {
      if (!item.productId?.trim()) {
        throw new BadRequestException('Cart contains an invalid product reference');
      }

      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new BadRequestException('Cart contains an invalid quantity');
      }

      quantityByProductId.set(item.productId, (quantityByProductId.get(item.productId) ?? 0) + item.quantity);
    }

    const products = await this.catalog.getProductsByIds([...quantityByProductId.keys()]);
    const productById = new Map(products.map((product) => [product.id, product]));

    if (productById.size !== quantityByProductId.size) {
      throw new BadRequestException('Some products are unavailable');
    }

    return [...quantityByProductId.entries()].map(([productId, quantity]) => {
      const product = productById.get(productId);

      if (!product) {
        throw new BadRequestException('Some products are unavailable');
      }

      return {
        productId,
        quantity,
        price: product.price,
        name: product.name
      };
    });
  }
}
