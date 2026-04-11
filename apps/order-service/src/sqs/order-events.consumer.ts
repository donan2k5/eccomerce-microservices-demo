import { Injectable } from '@nestjs/common';

import { EventType, type BaseEvent } from '@shared/events';

import { OrdersStatusRepository } from '../orders/orders.persistence';
import { OrderSagaService } from '../saga/order-saga.service';

@Injectable()
export class OrderEventsConsumer {
  constructor(
    private readonly orderSaga: OrderSagaService,
    private readonly orderStore: OrdersStatusRepository
  ) {}

  async handle(event: BaseEvent): Promise<void> {
    switch (event.type) {
      case EventType.INVENTORY_RESERVATION_FAILED:
        await this.orderSaga.handleInventoryReservationFailed(this.orderStore, event as never);
        return;
      case EventType.PAYMENT_COMPLETED:
        await this.orderSaga.handlePaymentCompleted(this.orderStore, event as never);
        return;
      case EventType.PAYMENT_FAILED:
        await this.orderSaga.handlePaymentFailed(this.orderStore, event as never);
        return;
      default:
        return;
    }
  }
}
