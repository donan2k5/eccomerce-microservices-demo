import { EventType, createDomainEvent, type BaseEvent } from '@shared/events';
import { OutboxStatus, type NewOutboxEntry } from '@shared/outbox/outbox.entity';

import { PaymentStatus, type PaymentRecord } from '../payments/payment.entity';

export interface PaymentLine {
  productId: string;
  quantity: number;
  price: number;
  name: string;
}

interface InventoryReservedPayload {
  orderId: string;
  items: PaymentLine[];
  total: number;
}

export interface PaymentManager {
  createPayment(input: Omit<PaymentRecord, 'id' | 'createdAt'>): Promise<PaymentRecord>;
  saveOutbox(input: NewOutboxEntry): Promise<unknown>;
}

export class PaymentSagaService {
  constructor(
    private readonly decideSuccess: (event: BaseEvent<InventoryReservedPayload>) => boolean,
    private readonly createEventId: () => string
  ) {}

  async handleInventoryReserved(
    manager: PaymentManager,
    event: BaseEvent<InventoryReservedPayload>
  ): Promise<void> {
    const success = this.decideSuccess(event);
    const payment = await manager.createPayment({
      orderId: event.payload.orderId,
      amount: event.payload.total,
      status: success ? PaymentStatus.COMPLETED : PaymentStatus.FAILED
    });
    const eventType = success ? EventType.PAYMENT_COMPLETED : EventType.PAYMENT_FAILED;
    const eventId = this.createEventId();

    await manager.saveOutbox({
      aggregateType: 'Payment',
      aggregateId: payment.id,
      eventId,
      eventType,
      status: OutboxStatus.PENDING,
      payload: createDomainEvent({
        id: eventId,
        type: eventType,
        aggregateId: payment.id,
        payload: {
          orderId: event.payload.orderId,
          paymentId: payment.id,
          items: event.payload.items
        }
      })
    });
  }
}
