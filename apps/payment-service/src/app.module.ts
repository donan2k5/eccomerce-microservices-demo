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

import { PaymentSagaService } from './saga/payment-saga.service';
import { PaymentOutboxRelayService } from './outbox/payment-outbox-relay.service';
import { PaymentOutboxRelayScheduler } from './outbox/payment-outbox-relay.scheduler';
import { PaymentsApplicationService } from './payments/payments.application.service';
import { PaymentsController } from './payments/payments.controller';
import {
  PaymentsQueryService,
  PaymentsTransactionManagerFactory
} from './payments/payments.persistence';
import { PaymentEntity } from './payments/payment.entity';
import { PaymentEventsConsumer } from './sqs/payment-events.consumer';
import { PaymentQueuePollerService } from './sqs/payment-queue-poller.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    SqsModule,
    TypeOrmModule.forRoot(
      createTypeOrmOptions('payments_db', [PaymentEntity, OutboxEntity, ProcessedEventEntity])
    ),
    TypeOrmModule.forFeature([PaymentEntity, OutboxEntity, ProcessedEventEntity])
  ],
  controllers: [PaymentsController],
  providers: [
    PaymentsQueryService,
    PaymentsTransactionManagerFactory,
    PaymentsApplicationService,
    PaymentEventsConsumer,
    PaymentQueuePollerService,
    PaymentOutboxRelayScheduler,
    TypeOrmProcessedEventsStore,
    TypeOrmOutboxRepository,
    {
      provide: SqsConsumerService,
      inject: [AwsSqsReceiverService, TypeOrmProcessedEventsStore],
      useFactory: (receiver: AwsSqsReceiverService, store: TypeOrmProcessedEventsStore) =>
        new SqsConsumerService(receiver, store)
    },
    {
      provide: PaymentOutboxRelayService,
      inject: [TypeOrmOutboxRepository, SqsPublisherService],
      useFactory: (repository: TypeOrmOutboxRepository, publisher: SqsPublisherService) =>
        new PaymentOutboxRelayService(repository, publisher)
    },
    {
      provide: PaymentSagaService,
      useFactory: () =>
        new PaymentSagaService(
          () => Math.random() > parseFloat(process.env.PAYMENT_FAIL_RATE || '0.1'),
          () => randomUUID()
        )
    }
  ]
})
export class AppModule {}
