import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

import { EventType, type BaseEvent } from '@shared/events';

export enum OutboxStatus {
  PENDING = 'PENDING',
  PUBLISHED = 'PUBLISHED',
  FAILED = 'FAILED'
}

@Entity('outbox')
export class OutboxEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  aggregateType!: string;

  @Column()
  aggregateId!: string;

  @Column()
  eventId!: string;

  @Column({
    type: 'varchar'
  })
  eventType!: EventType;

  @Column({
    type: 'jsonb'
  })
  payload!: BaseEvent;

  @Column({
    type: 'varchar',
    default: OutboxStatus.PENDING
  })
  status!: OutboxStatus;

  @Column({
    type: 'int',
    default: 0
  })
  attempts!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @Column({
    type: 'timestamptz',
    nullable: true
  })
  publishedAt!: Date | null;

  @Column({
    type: 'text',
    nullable: true
  })
  lastError!: string | null;
}

export interface NewOutboxEntry {
  aggregateType: string;
  aggregateId: string;
  eventId: string;
  eventType: EventType;
  payload: BaseEvent;
  status: OutboxStatus;
}
