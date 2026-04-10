import { EventType, createDomainEvent } from '@shared/events';

import { PaymentsApplicationService } from './payments.application.service';

describe('PaymentsApplicationService', () => {
  it('handles INVENTORY_RESERVED inside a datasource transaction', async () => {
    const transactionManager = { id: 'tx-manager' };
    const dataSource = {
      transaction: jest.fn(async (work: (manager: unknown) => Promise<unknown>) => work(transactionManager))
    };
    const saga = {
      handleInventoryReserved: jest.fn(async () => undefined)
    };
    const managerFactory = {
      create: jest.fn(() => ({ manager: transactionManager }))
    };
    const queryService = {
      getByOrderId: jest.fn()
    };

    const service = new PaymentsApplicationService(
      dataSource as never,
      saga as never,
      managerFactory as never,
      queryService as never
    );

    await service.handleInventoryReserved(
      createDomainEvent({
        id: 'event-1',
        type: EventType.INVENTORY_RESERVED,
        aggregateId: 'order-1',
        payload: { orderId: 'order-1', items: [], total: 0 }
      })
    );

    expect(dataSource.transaction).toHaveBeenCalled();
    expect(managerFactory.create).toHaveBeenCalledWith(transactionManager);
    expect(saga.handleInventoryReserved).toHaveBeenCalled();
  });
});
