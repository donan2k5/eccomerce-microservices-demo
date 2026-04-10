import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';

import type { UserEntity } from '../users/user.entity';

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UsersPort {
  findByEmail(email: string): Promise<UserEntity | null>;
  createUser(input: { email: string; passwordHash: string; name: string }): Promise<UserEntity>;
}

export interface HashPort {
  hash(value: string): Promise<string>;
  compare(raw: string, hashed: string): Promise<boolean>;
}

export interface TokenPort {
  sign(payload: { sub: string; email: string; name: string }): string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersPort,
    private readonly hasher: HashPort,
    private readonly tokenService: TokenPort
  ) {}

  async register(input: RegisterInput) {
    const existingUser = await this.users.findByEmail(input.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const passwordHash = await this.hasher.hash(input.password);
    const user = await this.users.createUser({
      email: input.email,
      passwordHash,
      name: input.name
    });

    return {
      accessToken: this.tokenService.sign({
        sub: user.id,
        email: user.email,
        name: user.name
      }),
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    };
  }

  async login(input: LoginInput) {
    const user = await this.users.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const matches = await this.hasher.compare(input.password, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      accessToken: this.tokenService.sign({
        sub: user.id,
        email: user.email,
        name: user.name
      }),
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    };
  }
}
