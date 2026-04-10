import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';

import type { UserEntity } from './user.entity';

@Injectable()
export class UsersService {
  private readonly users = new Map<string, UserEntity>();

  async findByEmail(email: string): Promise<UserEntity | null> {
    return Array.from(this.users.values()).find((user) => user.email === email) || null;
  }

  async createUser(input: Omit<UserEntity, 'id' | 'createdAt'>): Promise<UserEntity> {
    const user: UserEntity = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      ...input
    };
    this.users.set(user.id, user);
    return user;
  }
}
