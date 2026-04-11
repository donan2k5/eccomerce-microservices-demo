import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { OutboxEntity, OutboxStatus } from './outbox.entity';
import type { OutboxRelayRepository, PendingOutboxRecord } from './outbox-relay.service';

@Injectable()
export class TypeOrmOutboxRepository implements OutboxRelayRepository {
  constructor(
    @InjectRepository(OutboxEntity)
    private readonly outboxRepository: Repository<OutboxEntity>
  ) {}

  async getPending(limit = 20): Promise<PendingOutboxRecord[]> {
    return this.outboxRepository.find({
      where: {
        status: OutboxStatus.PENDING
      },
      order: {
        createdAt: 'ASC'
      },
      take: limit
    });
  }

  async markPublished(id: string): Promise<void> {
    await this.outboxRepository.update(id, {
      status: OutboxStatus.PUBLISHED,
      attempts: 0,
      lastError: null,
      publishedAt: new Date()
    });
  }

  async recordAttempt(id: string, attempts: number, reason: string): Promise<void> {
    await this.outboxRepository.update(id, {
      attempts,
      lastError: reason
    });
  }

  async markFailed(id: string, attempts: number, reason: string): Promise<void> {
    await this.outboxRepository.update(id, {
      status: OutboxStatus.FAILED,
      attempts,
      lastError: reason
    });
  }
}
