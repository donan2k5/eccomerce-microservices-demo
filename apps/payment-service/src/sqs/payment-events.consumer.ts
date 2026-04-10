import { Injectable } from '@nestjs/common';

import { EventType, type BaseEvent } from '@shared/events';

import { PaymentsService } from '../payments/payments.service';
import { PaymentSagaService } from '../saga/payment-saga.service';

@Injectable()
export class PaymentEventsConsumer {
  constructor(
    private readonly paymentSaga: PaymentSagaService,
    private readonly paymentsService: PaymentsService
  ) {}

  async handle(event: BaseEvent): Promise<void> {
    if (event.type === EventType.INVENTORY_RESERVED) {
      await this.paymentSaga.handleInventoryReserved(this.paymentsService, event as never);
    }
  }
}
