import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

import { SqsConsumerService, type BaseEvent } from '@shared';

import { OrderEventsConsumer } from './order-events.consumer';

@Injectable()
export class OrderQueuePollerService {
  constructor(
    private readonly sqsConsumerService: SqsConsumerService,
    private readonly orderEventsConsumer: OrderEventsConsumer
  ) {}

  @Interval(5000)
  async poll(): Promise<void> {
    const queueUrl = process.env.SQS_ORDER_QUEUE_URL;
    if (!queueUrl) {
      return;
    }

    await this.sqsConsumerService.pollQueue(queueUrl, (event: BaseEvent) =>
      this.orderEventsConsumer.handle(event)
    );
  }
}
