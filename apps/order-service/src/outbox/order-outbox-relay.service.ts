import { Injectable } from '@nestjs/common';

import { EventType } from '@shared/events';
import {
  OutboxRelayService,
  type OutboxPublisher,
  type OutboxRelayRepository
} from '@shared/outbox/outbox-relay.service';

@Injectable()
export class OrderOutboxRelayService extends OutboxRelayService {
  constructor(repository: OutboxRelayRepository, publisher: OutboxPublisher) {
    super(repository, publisher);
  }

  protected resolveQueueUrls(eventType: EventType): string[] {
    switch (eventType) {
      case EventType.ORDER_CREATED:
        return [process.env.SQS_INVENTORY_QUEUE_URL || 'inventory-service-queue'];
      default:
        return [];
    }
  }
}
