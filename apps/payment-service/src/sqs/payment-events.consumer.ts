import { Injectable } from '@nestjs/common';

import { EventType, type BaseEvent } from '@shared/events';

import { PaymentsApplicationService } from '../payments/payments.application.service';

@Injectable()
export class PaymentEventsConsumer {
  constructor(private readonly paymentsApplicationService: PaymentsApplicationService) {}

  async handle(event: BaseEvent): Promise<void> {
    if (event.type === EventType.INVENTORY_RESERVED) {
      await this.paymentsApplicationService.handleInventoryReserved(event);
    }
  }
}
