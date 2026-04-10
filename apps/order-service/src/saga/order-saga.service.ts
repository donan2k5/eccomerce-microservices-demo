import { Injectable } from '@nestjs/common';

import type { BaseEvent } from '@shared/events';

import { OrderStatus } from '../orders/order.entity';

export interface OrderStatusRepository {
  updateStatus(orderId: string, status: OrderStatus): Promise<void>;
}

@Injectable()
export class OrderSagaService {
  async handleInventoryReservationFailed(
    repository: OrderStatusRepository,
    event: BaseEvent<{ orderId: string }>
  ): Promise<void> {
    await repository.updateStatus(event.payload.orderId, OrderStatus.CANCELLED);
  }

  async handlePaymentCompleted(
    repository: OrderStatusRepository,
    event: BaseEvent<{ orderId: string }>
  ): Promise<void> {
    await repository.updateStatus(event.payload.orderId, OrderStatus.CONFIRMED);
  }

  async handlePaymentFailed(
    repository: OrderStatusRepository,
    event: BaseEvent<{ orderId: string }>
  ): Promise<void> {
    await repository.updateStatus(event.payload.orderId, OrderStatus.CANCELLED);
  }
}
