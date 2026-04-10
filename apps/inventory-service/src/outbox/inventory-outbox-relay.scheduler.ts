import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';

import { InventoryOutboxRelayService } from './inventory-outbox-relay.service';

@Injectable()
export class InventoryOutboxRelayScheduler {
  constructor(private readonly relay: InventoryOutboxRelayService) {}

  @Interval(5000)
  async flush(): Promise<void> {
    await this.relay.flushPending();
  }
}
