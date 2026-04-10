import { Module } from '@nestjs/common';
import { randomUUID } from 'crypto';

import { PaymentSagaService } from './saga/payment-saga.service';
import { PaymentsController } from './payments/payments.controller';
import { PaymentsService } from './payments/payments.service';
import { PaymentEventsConsumer } from './sqs/payment-events.consumer';

@Module({
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    PaymentEventsConsumer,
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
