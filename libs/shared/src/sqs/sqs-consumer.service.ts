import { Injectable, Logger } from '@nestjs/common';

import type { BaseEvent } from '@shared/events';

export interface ReceivedSqsMessage {
  receiptHandle: string;
  body: string;
}

export interface SqsReceiverClient {
  receive(queueUrl: string): Promise<ReceivedSqsMessage[]>;
  delete(queueUrl: string, receiptHandle: string): Promise<void>;
}

export interface ProcessedEventsStore {
  has(eventId: string): Promise<boolean>;
  save(eventId: string, eventType: string): Promise<void>;
}

@Injectable()
export class SqsConsumerService {
  private readonly logger = new Logger(SqsConsumerService.name);

  constructor(
    private readonly sqsClient: SqsReceiverClient,
    private readonly processedEvents: ProcessedEventsStore
  ) {}

  async pollQueue(
    queueUrl: string,
    handler: (event: BaseEvent) => Promise<void>
  ): Promise<void> {
    const messages = await this.sqsClient.receive(queueUrl);

    for (const message of messages) {
      const event = JSON.parse(message.body) as BaseEvent;

      if (await this.processedEvents.has(event.id)) {
        await this.sqsClient.delete(queueUrl, message.receiptHandle);
        continue;
      }

      try {
        await handler(event);
        await this.processedEvents.save(event.id, event.type);
        await this.sqsClient.delete(queueUrl, message.receiptHandle);
      } catch (error) {
        this.logger.error(
          `Failed to process event ${event.id}`,
          error instanceof Error ? error.stack : undefined
        );
      }
    }
  }
}
