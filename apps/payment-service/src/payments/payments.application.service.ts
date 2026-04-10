import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import type { BaseEvent } from '@shared/events';

import { PaymentSagaService } from '../saga/payment-saga.service';
import {
  PaymentsQueryService,
  PaymentsTransactionManagerFactory
} from './payments.persistence';

@Injectable()
export class PaymentsApplicationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly paymentSagaService: PaymentSagaService,
    private readonly managerFactory: PaymentsTransactionManagerFactory,
    private readonly queryService: PaymentsQueryService
  ) {}

  async getByOrderId(orderId: string) {
    return this.queryService.getByOrderId(orderId);
  }

  async handleInventoryReserved(event: BaseEvent) {
    return this.dataSource.transaction(async (manager) =>
      this.paymentSagaService.handleInventoryReserved(this.managerFactory.create(manager), event as never)
    );
  }
}
