import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { OutboxEntity, ProcessedEventEntity } from '@shared';

import { InventoryEntity } from './inventory/inventory.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASS     || 'postgres',
  database: 'inventory_db',
  entities: [InventoryEntity, OutboxEntity, ProcessedEventEntity],
  migrations: ['apps/inventory-service/src/migrations/*.ts'],
  synchronize: false,
});
