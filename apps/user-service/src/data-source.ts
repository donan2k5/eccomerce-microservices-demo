import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { UserEntity } from './users/user.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASS     || 'postgres',
  database: 'users_db',
  entities: [UserEntity],
  migrations: ['apps/user-service/src/migrations/*.ts'],
  synchronize: false,
});
