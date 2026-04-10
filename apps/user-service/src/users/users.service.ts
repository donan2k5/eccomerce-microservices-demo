import { Injectable } from '@nestjs/common';

import type { UserEntity } from './user.entity';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.usersRepository.findByEmail(email);
  }

  async createUser(input: Omit<UserEntity, 'id' | 'createdAt'>): Promise<UserEntity> {
    return this.usersRepository.createUser(input);
  }
}
