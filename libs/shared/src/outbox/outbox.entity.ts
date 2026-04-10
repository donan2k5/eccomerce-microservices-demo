import { EventType, type BaseEvent } from '@shared/events';

export enum OutboxStatus {
  PENDING = 'PENDING',
  PUBLISHED = 'PUBLISHED',
  FAILED = 'FAILED'
}

export interface OutboxEntity {
  id: string;
  aggregateType: string;
  aggregateId: string;
  eventId: string;
  eventType: EventType;
  payload: BaseEvent;
  status: OutboxStatus;
  attempts: number;
  createdAt?: string;
  publishedAt?: string | null;
}

export interface NewOutboxEntry {
  aggregateType: string;
  aggregateId: string;
  eventId: string;
  eventType: EventType;
  payload: BaseEvent;
  status: OutboxStatus;
}
