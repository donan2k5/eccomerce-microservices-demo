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

import { InventoryApplicationService } from './inventory/inventory.application.service';
import { InventoryController } from './inventory/inventory.controller';
import {
  InventoryQueryService,
  InventoryTransactionManagerFactory
} from './inventory/inventory.persistence';
import { InventoryEntity } from './inventory/inventory.entity';
import { InventoryOutboxRelayScheduler } from './outbox/inventory-outbox-relay.scheduler';
import { InventorySagaService } from './saga/inventory-saga.service';
import { InventoryOutboxRelayService } from './outbox/inventory-outbox-relay.service';
import { InventoryEventsConsumer } from './sqs/inventory-events.consumer';
import { InventoryQueuePollerService } from './sqs/inventory-queue-poller.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    SqsModule,
    TypeOrmModule.forRoot(
      createTypeOrmOptions('inventory_db', [InventoryEntity, OutboxEntity, ProcessedEventEntity])
    ),
    TypeOrmModule.forFeature([InventoryEntity, OutboxEntity, ProcessedEventEntity])
  ],
  controllers: [InventoryController],
  providers: [
    InventoryQueryService,
    InventoryTransactionManagerFactory,
    InventoryApplicationService,
    InventoryEventsConsumer,
    InventoryQueuePollerService,
    InventoryOutboxRelayScheduler,
    TypeOrmProcessedEventsStore,
    TypeOrmOutboxRepository,
    {
      provide: SqsConsumerService,
      inject: [AwsSqsReceiverService, TypeOrmProcessedEventsStore],
      useFactory: (receiver: AwsSqsReceiverService, store: TypeOrmProcessedEventsStore) =>
        new SqsConsumerService(receiver, store)
    },
    {
      provide: InventoryOutboxRelayService,
      inject: [TypeOrmOutboxRepository, SqsPublisherService],
      useFactory: (repository: TypeOrmOutboxRepository, publisher: SqsPublisherService) =>
        new InventoryOutboxRelayService(repository, publisher)
    },
    {
      provide: InventorySagaService,
      useFactory: () => new InventorySagaService(() => randomUUID())
    }
  ]
})
export class AppModule {}
