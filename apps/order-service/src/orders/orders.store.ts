import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';

import type { NewOutboxEntry } from '@shared/outbox/outbox.entity';

import { OrderStatus, type OrderRecord } from './order.entity';

@Injectable()
export class InMemoryOrderStore {
  private readonly orders = new Map<string, OrderRecord>();
  private readonly outbox: NewOutboxEntry[] = [];

  async createOrder(input: Omit<OrderRecord, 'id'>): Promise<OrderRecord> {
    const order: OrderRecord = {
      id: randomUUID(),
      ...input
    };
    this.orders.set(order.id, order);
    return order;
  }

  async saveOutbox(input: NewOutboxEntry): Promise<void> {
    this.outbox.push(input);
  }

  async updateStatus(orderId: string, status: OrderStatus): Promise<void> {
    const order = this.orders.get(orderId);
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    order.status = status;
  }

  async getOrder(orderId: string): Promise<OrderRecord> {
    const order = this.orders.get(orderId);
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    return order;
  }
}
