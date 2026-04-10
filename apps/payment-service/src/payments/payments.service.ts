import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';

import type { NewOutboxEntry } from '@shared/outbox/outbox.entity';

import type { PaymentRecord } from './payment.entity';

@Injectable()
export class PaymentsService {
  private readonly payments = new Map<string, PaymentRecord>();
  private readonly outbox: NewOutboxEntry[] = [];

  async createPayment(input: Omit<PaymentRecord, 'id'>): Promise<PaymentRecord> {
    const payment: PaymentRecord = {
      id: randomUUID(),
      ...input
    };
    this.payments.set(payment.orderId, payment);
    return payment;
  }

  async getByOrderId(orderId: string): Promise<PaymentRecord> {
    const payment = this.payments.get(orderId);
    if (!payment) {
      throw new NotFoundException(`Payment for order ${orderId} not found`);
    }

    return payment;
  }

  async saveOutbox(entry: NewOutboxEntry): Promise<void> {
    this.outbox.push(entry);
  }
}
