import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { OutboxEntity, ProcessedEventEntity } from '@shared';

import { OrderEntity } from './orders/order.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASS     || 'postgres',
  database: 'orders_db',
  entities: [OrderEntity, OutboxEntity, ProcessedEventEntity],
  migrations: ['apps/order-service/src/migrations/*.ts'],
  synchronize: false,
});
