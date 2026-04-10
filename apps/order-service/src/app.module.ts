import { Module } from '@nestjs/common';
import { randomUUID } from 'crypto';

import { CheckoutService } from './orders/checkout.service';
import { OrdersController } from './orders/orders.controller';
import { InMemoryOrderStore } from './orders/orders.store';
import { OrderSagaService } from './saga/order-saga.service';
import { OrderEventsConsumer } from './sqs/order-events.consumer';

@Module({
  controllers: [OrdersController],
  providers: [
    InMemoryOrderStore,
    OrderSagaService,
    OrderEventsConsumer,
    {
      provide: CheckoutService,
      useFactory: () => new CheckoutService(() => randomUUID())
    }
  ]
})
export class AppModule {}
