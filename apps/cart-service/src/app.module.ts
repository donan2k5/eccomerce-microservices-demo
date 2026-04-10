import { Module } from '@nestjs/common';

import { CartController } from './cart/cart.controller';
import { CartService } from './cart/cart.service';
import { CartRedisStore } from './cart/cart.redis-store';

@Module({
  controllers: [CartController],
  providers: [
    CartRedisStore,
    {
      provide: CartService,
      inject: [CartRedisStore],
      useFactory: (store: CartRedisStore) => new CartService(store)
    }
  ]
})
export class AppModule {}
