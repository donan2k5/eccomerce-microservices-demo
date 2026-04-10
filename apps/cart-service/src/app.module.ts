import { Module } from '@nestjs/common';

import { CartController } from './cart/cart.controller';
import { CartService } from './cart/cart.service';
import { InMemoryCartStore } from './cart/cart.store';

@Module({
  controllers: [CartController],
  providers: [
    InMemoryCartStore,
    {
      provide: CartService,
      inject: [InMemoryCartStore],
      useFactory: (store: InMemoryCartStore) => new CartService(store)
    }
  ]
})
export class AppModule {}
