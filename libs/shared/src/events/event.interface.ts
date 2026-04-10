import { EventType } from './event-types.enum';

export interface BaseEvent<TPayload = unknown> {
  id: string;
  type: EventType;
  aggregateId: string;
  payload: TPayload;
  timestamp: string;
}

export interface CreateDomainEventInput<TPayload> {
  id: string;
  type: EventType;
  aggregateId: string;
  payload: TPayload;
  timestamp?: string;
}

export function createDomainEvent<TPayload>(
  input: CreateDomainEventInput<TPayload>
): BaseEvent<TPayload> {
  return {
    ...input,
    timestamp: input.timestamp ?? new Date().toISOString()
  };
}
