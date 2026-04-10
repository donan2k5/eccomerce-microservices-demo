import { EventType, createDomainEvent } from '@shared/events';

import { InventoryApplicationService } from './inventory.application.service';

describe('InventoryApplicationService', () => {
  it('handles ORDER_CREATED inside a datasource transaction', async () => {
    const transactionManager = { id: 'tx-manager' };
    const dataSource = {
      transaction: jest.fn(async (work: (manager: unknown) => Promise<unknown>) => work(transactionManager))
    };
    const saga = {
      handleOrderCreated: jest.fn(async () => undefined),
      handlePaymentFailed: jest.fn(async () => undefined)
    };
    const managerFactory = {
      create: jest.fn(() => ({ manager: transactionManager }))
    };
    const queryService = {
      getInventory: jest.fn(),
      setInventory: jest.fn()
    };

    const service = new InventoryApplicationService(
      dataSource as never,
      saga as never,
      managerFactory as never,
      queryService as never
    );

    await service.handleOrderCreated(
      createDomainEvent({
        id: 'event-1',
        type: EventType.ORDER_CREATED,
        aggregateId: 'order-1',
        payload: { orderId: 'order-1', items: [], total: 0 }
      })
    );

    expect(dataSource.transaction).toHaveBeenCalled();
    expect(managerFactory.create).toHaveBeenCalledWith(transactionManager);
    expect(saga.handleOrderCreated).toHaveBeenCalled();
  });
});
