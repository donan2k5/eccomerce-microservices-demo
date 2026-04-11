import { EventType, type BaseEvent } from '@shared/events';

export interface PendingOutboxRecord {
  id: string;
  eventType: EventType;
  payload: BaseEvent;
  attempts: number;
}

export interface OutboxRelayRepository {
  getPending(limit?: number): Promise<PendingOutboxRecord[]>;
  markPublished(id: string): Promise<void>;
  recordAttempt(id: string, attempts: number, reason: string): Promise<void>;
  markFailed(id: string, attempts: number, reason: string): Promise<void>;
}

export interface OutboxPublisher {
  send(queueUrl: string, messageBody: string): Promise<void>;
}

export abstract class OutboxRelayService {
  constructor(
    private readonly repository: OutboxRelayRepository,
    private readonly publisher: OutboxPublisher
  ) {}

  async flushPending(limit = 20): Promise<void> {
    const records = await this.repository.getPending(limit);

    for (const record of records) {
      try {
        const queueUrls = this.resolveQueueUrls(record.eventType);

        for (const queueUrl of queueUrls) {
          await this.publisher.send(queueUrl, JSON.stringify(record.payload));
        }

        await this.repository.markPublished(record.id);
      } catch (error) {
        const attempts = record.attempts + 1;
        const message = error instanceof Error ? error.message : 'Unknown publish error';

        if (attempts >= 3) {
          await this.repository.markFailed(record.id, attempts, message);
          continue;
        }

        await this.repository.recordAttempt(record.id, attempts, message);
      }
    }
  }

  protected abstract resolveQueueUrls(eventType: EventType): string[];
}
