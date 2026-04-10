import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { CheckoutService } from './checkout.service';
import { InMemoryOrderStore } from './orders.store';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly checkoutService: CheckoutService,
    private readonly orderStore: InMemoryOrderStore
  ) {}

  @Post('checkout')
  async checkout(
    @Body()
    body: {
      userId: string;
      items: Array<{ productId: string; quantity: number; price: number; name: string }>;
    }
  ) {
    return this.checkoutService.checkout(this.orderStore, body);
  }

  @Get(':orderId')
  async getOrder(@Param('orderId') orderId: string) {
    return this.orderStore.getOrder(orderId);
  }
}
