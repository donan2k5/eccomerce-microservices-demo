import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { OrdersApplicationService } from './orders.application.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersApplicationService: OrdersApplicationService) {}

  @Post('checkout')
  async checkout(
    @Body()
    body: {
      userId: string;
      items: Array<{ productId: string; quantity: number; price: number; name: string }>;
    }
  ) {
    return this.ordersApplicationService.checkout(body);
  }

  @Get(':orderId')
  async getOrder(@Param('orderId') orderId: string) {
    return this.ordersApplicationService.getOrder(orderId);
  }
}
