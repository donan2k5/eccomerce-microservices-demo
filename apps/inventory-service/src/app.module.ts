import { Module } from '@nestjs/common';
import { randomUUID } from 'crypto';

import { InventoryController } from './inventory/inventory.controller';
import { InventoryService } from './inventory/inventory.service';
import { InventorySagaService } from './saga/inventory-saga.service';
import { InventoryEventsConsumer } from './sqs/inventory-events.consumer';

@Module({
  controllers: [InventoryController],
  providers: [
    InventoryService,
    InventoryEventsConsumer,
    {
      provide: InventorySagaService,
      useFactory: () => new InventorySagaService(() => randomUUID())
    }
  ]
})
export class AppModule {}
