import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

import { SqsConsumerService, type BaseEvent } from '@shared';

import { InventoryEventsConsumer } from './inventory-events.consumer';

@Injectable()
export class InventoryQueuePollerService {
  constructor(
    private readonly sqsConsumerService: SqsConsumerService,
    private readonly inventoryEventsConsumer: InventoryEventsConsumer
  ) {}

  @Interval(5000)
  async poll(): Promise<void> {
    const queueUrl = process.env.SQS_INVENTORY_QUEUE_URL;
    if (!queueUrl) {
      return;
    }

    await this.sqsConsumerService.pollQueue(queueUrl, (event: BaseEvent) =>
      this.inventoryEventsConsumer.handle(event)
    );
  }
}
