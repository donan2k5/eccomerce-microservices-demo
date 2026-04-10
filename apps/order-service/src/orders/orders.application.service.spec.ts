import { OrdersApplicationService } from './orders.application.service';

describe('OrdersApplicationService', () => {
  it('executes checkout inside a datasource transaction', async () => {
    const transactionManager = { id: 'tx-manager' };
    const dataSource = {
      transaction: jest.fn(async (work: (manager: unknown) => Promise<unknown>) => work(transactionManager))
    };
    const checkoutService = {
      checkout: jest.fn(async () => ({ orderId: 'order-1', status: 'PENDING', message: 'Order processing' }))
    };
    const managerFactory = {
      create: jest.fn(() => ({ manager: transactionManager }))
    };
    const queryService = {
      getOrder: jest.fn(async () => ({ id: 'order-1' }))
    };

    const service = new OrdersApplicationService(
      dataSource as never,
      checkoutService as never,
      managerFactory as never,
      queryService as never
    );

    await service.checkout({
      userId: 'user-1',
      items: []
    });

    expect(dataSource.transaction).toHaveBeenCalled();
    expect(managerFactory.create).toHaveBeenCalledWith(transactionManager);
    expect(checkoutService.checkout).toHaveBeenCalled();
  });
});
