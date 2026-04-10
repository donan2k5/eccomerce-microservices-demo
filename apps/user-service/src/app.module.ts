import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';

import { createTypeOrmOptions, JwtStrategy } from '@shared';

import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { UsersController } from './users/users.controller';
import { UserEntity } from './users/user.entity';
import { UsersRepository } from './users/users.repository';
import { UsersService } from './users/users.service';

@Module({
  imports: [
    TypeOrmModule.forRoot(createTypeOrmOptions('users_db', [UserEntity])),
    TypeOrmModule.forFeature([UserEntity])
  ],
  controllers: [AuthController, UsersController],
  providers: [
    UsersRepository,
    UsersService,
    JwtStrategy,
    JwtService,
    {
      provide: AuthService,
      inject: [UsersService, JwtService],
      useFactory: (usersService: UsersService, jwtService: JwtService) =>
        new AuthService(
          usersService,
          {
            hash: (value) => bcrypt.hash(value, 10),
            compare: (raw, hashed) => bcrypt.compare(raw, hashed)
          },
          {
            sign: (payload) =>
              jwtService.sign(payload, {
                secret: process.env.JWT_SECRET || 'change-me-in-production',
                expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as never
              })
          }
        )
    }
  ]
})
export class AppModule {}
