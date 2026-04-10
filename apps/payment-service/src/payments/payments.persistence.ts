import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

import type { NewOutboxEntry } from '@shared/outbox/outbox.entity';
import { OutboxEntity } from '@shared/outbox/outbox.entity';

import { PaymentEntity, type PaymentRecord } from './payment.entity';

@Injectable()
export class PaymentsQueryService {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly paymentsRepository: Repository<PaymentEntity>
  ) {}

  async getByOrderId(orderId: string): Promise<PaymentEntity> {
    const payment = await this.paymentsRepository.findOne({
      where: { orderId }
    });

    if (!payment) {
      throw new NotFoundException(`Payment for order ${orderId} not found`);
    }

    return payment;
  }
}

export class PaymentsTransactionManager {
  constructor(private readonly manager: EntityManager) {}

  async createPayment(input: Omit<PaymentRecord, 'id' | 'createdAt'>): Promise<PaymentEntity> {
    const repository = this.manager.getRepository(PaymentEntity);
    return repository.save(repository.create(input));
  }

  async saveOutbox(entry: NewOutboxEntry): Promise<OutboxEntity> {
    const repository = this.manager.getRepository(OutboxEntity);
    return repository.save(repository.create(entry));
  }
}

@Injectable()
export class PaymentsTransactionManagerFactory {
  create(manager: EntityManager): PaymentsTransactionManager {
    return new PaymentsTransactionManager(manager);
  }
}
