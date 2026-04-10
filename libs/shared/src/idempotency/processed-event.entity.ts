import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity('processed_events')
export class ProcessedEventEntity {
  @PrimaryColumn()
  eventId!: string;

  @Column()
  eventType!: string;

  @CreateDateColumn()
  processedAt!: Date;
}
