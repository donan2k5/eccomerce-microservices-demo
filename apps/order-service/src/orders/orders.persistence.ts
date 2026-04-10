import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

import type { NewOutboxEntry } from '@shared/outbox/outbox.entity';
import { OutboxEntity } from '@shared/outbox/outbox.entity';

import { OrderEntity, OrderStatus, type OrderRecord } from './order.entity';

@Injectable()
export class OrdersQueryService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>
  ) {}

  async getOrder(orderId: string): Promise<OrderEntity> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId }
    });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    return order;
  }
}

export class OrdersTransactionManager {
  constructor(private readonly manager: EntityManager) {}

  async createOrder(input: Omit<OrderRecord, 'id' | 'createdAt'>): Promise<OrderEntity> {
    const repository = this.manager.getRepository(OrderEntity);
    const order = repository.create(input);
    return repository.save(order);
  }

  async saveOutbox(input: NewOutboxEntry): Promise<OutboxEntity> {
    const repository = this.manager.getRepository(OutboxEntity);
    const record = repository.create(input);
    return repository.save(record);
  }
}

@Injectable()
export class OrdersStatusRepository {
  constructor(
    private readonly queryService: OrdersQueryService,
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>
  ) {}

  async updateStatus(orderId: string, status: OrderStatus): Promise<void> {
    const order = await this.queryService.getOrder(orderId);
    order.status = status;
    await this.orderRepository.save(order);
  }
}

@Injectable()
export class OrdersTransactionManagerFactory {
  create(manager: EntityManager): OrdersTransactionManager {
    return new OrdersTransactionManager(manager);
  }
}
