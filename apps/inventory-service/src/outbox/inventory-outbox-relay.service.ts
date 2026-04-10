import { Injectable } from '@nestjs/common';

import { EventType } from '@shared/events';
import {
  OutboxRelayService,
  type OutboxPublisher,
  type OutboxRelayRepository
} from '@shared/outbox/outbox-relay.service';

@Injectable()
export class InventoryOutboxRelayService extends OutboxRelayService {
  constructor(repository: OutboxRelayRepository, publisher: OutboxPublisher) {
    super(repository, publisher);
  }

  protected resolveQueueUrls(eventType: EventType): string[] {
    switch (eventType) {
      case EventType.INVENTORY_RESERVED:
        return [process.env.SQS_PAYMENT_QUEUE_URL || 'payment-service-queue'];
      case EventType.INVENTORY_RESERVATION_FAILED:
      case EventType.INVENTORY_RELEASED:
        return [process.env.SQS_ORDER_QUEUE_URL || 'order-service-queue'];
      default:
        return [];
    }
  }
}
