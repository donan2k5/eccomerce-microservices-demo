import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProcessedEventEntity } from './processed-event.entity';
import type { ProcessedEventsStore } from '../sqs/sqs-consumer.service';

@Injectable()
export class TypeOrmProcessedEventsStore implements ProcessedEventsStore {
  constructor(
    @InjectRepository(ProcessedEventEntity)
    private readonly processedEventsRepository: Repository<ProcessedEventEntity>
  ) {}

  async has(eventId: string): Promise<boolean> {
    return this.processedEventsRepository.exist({
      where: { eventId }
    });
  }

  async save(eventId: string, eventType: string): Promise<void> {
    await this.processedEventsRepository.save(
      this.processedEventsRepository.create({
        eventId,
        eventType
      })
    );
  }
}
