import { Controller, Get, Param } from '@nestjs/common';

import { PaymentsApplicationService } from './payments.application.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsApplicationService) {}

  @Get(':orderId')
  async getPaymentByOrderId(@Param('orderId') orderId: string) {
    return this.paymentsService.getByOrderId(orderId);
  }
}
