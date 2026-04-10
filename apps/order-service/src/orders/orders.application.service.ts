import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import type { CheckoutInput } from './checkout.service';
import { CheckoutService } from './checkout.service';
import { OrdersQueryService, OrdersTransactionManagerFactory } from './orders.persistence';

@Injectable()
export class OrdersApplicationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly checkoutService: CheckoutService,
    private readonly managerFactory: OrdersTransactionManagerFactory,
    private readonly queryService: OrdersQueryService
  ) {}

  async checkout(input: CheckoutInput) {
    return this.dataSource.transaction(async (manager) =>
      this.checkoutService.checkout(this.managerFactory.create(manager), input)
    );
  }

  async getOrder(orderId: string) {
    return this.queryService.getOrder(orderId);
  }
}
