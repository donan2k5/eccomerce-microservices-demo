import { Injectable } from '@nestjs/common';

import { EventType } from '@shared/events';
import {
  OutboxRelayService,
  type OutboxPublisher,
  type OutboxRelayRepository
} from '@shared/outbox/outbox-relay.service';

@Injectable()
export class PaymentOutboxRelayService extends OutboxRelayService {
  constructor(repository: OutboxRelayRepository, publisher: OutboxPublisher) {
    super(repository, publisher);
  }

  protected resolveQueueUrls(eventType: EventType): string[] {
    switch (eventType) {
      case EventType.PAYMENT_COMPLETED:
        return [process.env.SQS_ORDER_QUEUE_URL || 'order-service-queue'];
      case EventType.PAYMENT_FAILED:
        return [
          process.env.SQS_INVENTORY_QUEUE_URL || 'inventory-service-queue',
          process.env.SQS_ORDER_QUEUE_URL || 'order-service-queue'
        ];
      default:
        return [];
    }
  }
}
