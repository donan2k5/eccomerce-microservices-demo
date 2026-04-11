import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { OutboxEntity, ProcessedEventEntity } from '@shared';

import { PaymentEntity } from './payments/payment.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASS     || 'postgres',
  database: 'payments_db',
  entities: [PaymentEntity, OutboxEntity, ProcessedEventEntity],
  migrations: ['apps/payment-service/src/migrations/*.ts'],
  synchronize: false,
});
