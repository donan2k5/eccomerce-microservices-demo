import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { JwtStrategy } from '@shared/guards/jwt.strategy';

import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { UsersController } from './users/users.controller';
import { UsersService } from './users/users.service';

@Module({
  controllers: [AuthController, UsersController],
  providers: [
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
