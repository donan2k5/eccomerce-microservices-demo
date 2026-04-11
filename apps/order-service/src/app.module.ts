import { Module } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  AwsSqsReceiverService,
  createTypeOrmOptions,
  OutboxEntity,
  ProcessedEventEntity,
  SqsConsumerService,
  SqsModule,
  SqsPublisherService,
  TypeOrmOutboxRepository,
  TypeOrmProcessedEventsStore
} from '@shared';

import { CheckoutService } from './orders/checkout.service';
import { OrdersApplicationService } from './orders/orders.application.service';
import { OrdersController } from './orders/orders.controller';
import { ProductCatalogClient } from './orders/product-catalog.client';
import {
  OrdersQueryService,
  OrdersStatusRepository,
  OrdersTransactionManagerFactory
} from './orders/orders.persistence';
import { OrderEntity } from './orders/order.entity';
import { OrderOutboxRelayScheduler } from './outbox/order-outbox-relay.scheduler';
import { OrderSagaService } from './saga/order-saga.service';
import { OrderOutboxRelayService } from './outbox/order-outbox-relay.service';
import { OrderEventsConsumer } from './sqs/order-events.consumer';
import { OrderQueuePollerService } from './sqs/order-queue-poller.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    SqsModule,
    TypeOrmModule.forRoot(createTypeOrmOptions('orders_db', [OrderEntity, OutboxEntity, ProcessedEventEntity])),
    TypeOrmModule.forFeature([OrderEntity, OutboxEntity, ProcessedEventEntity])
  ],
  controllers: [OrdersController],
  providers: [
    OrdersQueryService,
    OrdersStatusRepository,
    OrdersTransactionManagerFactory,
    OrdersApplicationService,
    ProductCatalogClient,
    OrderSagaService,
    OrderEventsConsumer,
    OrderQueuePollerService,
    OrderOutboxRelayScheduler,
    TypeOrmProcessedEventsStore,
    TypeOrmOutboxRepository,
    {
      provide: SqsConsumerService,
      inject: [AwsSqsReceiverService, TypeOrmProcessedEventsStore],
      useFactory: (receiver: AwsSqsReceiverService, store: TypeOrmProcessedEventsStore) =>
        new SqsConsumerService(receiver, store)
    },
    {
      provide: OrderOutboxRelayService,
      inject: [TypeOrmOutboxRepository, SqsPublisherService],
      useFactory: (repository: TypeOrmOutboxRepository, publisher: SqsPublisherService) =>
        new OrderOutboxRelayService(repository, publisher)
    },
    {
      provide: CheckoutService,
      inject: [ProductCatalogClient],
      useFactory: (catalog: ProductCatalogClient) => new CheckoutService(catalog, () => randomUUID())
    }
  ]
})
export class AppModule {}
