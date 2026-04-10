import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

import { PaymentOutboxRelayService } from './payment-outbox-relay.service';

@Injectable()
export class PaymentOutboxRelayScheduler {
  constructor(private readonly relay: PaymentOutboxRelayService) {}

  @Interval(5000)
  async flush(): Promise<void> {
    await this.relay.flushPending();
  }
}
