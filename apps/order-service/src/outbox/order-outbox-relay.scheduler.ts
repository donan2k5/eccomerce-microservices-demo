import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

import { OrderOutboxRelayService } from './order-outbox-relay.service';

@Injectable()
export class OrderOutboxRelayScheduler {
  constructor(private readonly relay: OrderOutboxRelayService) {}

  @Interval(5000)
  async flush(): Promise<void> {
    await this.relay.flushPending();
  }
}
