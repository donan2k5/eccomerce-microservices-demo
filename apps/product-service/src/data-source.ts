import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { ProductEntity } from './products/product.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASS     || 'postgres',
  database: 'products_db',
  entities: [ProductEntity],
  migrations: ['apps/product-service/src/migrations/*.ts'],
  synchronize: false,
});
