import { EventType, createDomainEvent } from '@shared/events';

import { OutboxRelayService } from './outbox-relay.service';

class TestOutboxRelayService extends OutboxRelayService {
  protected resolveQueueUrls(eventType: EventType): string[] {
    if (eventType === EventType.PAYMENT_FAILED) {
      return ['inventory-queue', 'order-queue'];
    }

    return ['default-queue'];
  }
}

describe('OutboxRelayService', () => {
  it('fans out PAYMENT_FAILED to inventory and order queues', async () => {
    const repository = {
      getPending: jest.fn(async () => [
        {
          id: 'outbox-1',
          eventType: EventType.PAYMENT_FAILED,
          payload: createDomainEvent({
            id: 'payment-failed-1',
            type: EventType.PAYMENT_FAILED,
            aggregateId: 'order-1',
            payload: { orderId: 'order-1' }
          }),
          attempts: 0
        }
      ]),
      markPublished: jest.fn(async () => undefined),
      recordAttempt: jest.fn(async () => undefined),
      markFailed: jest.fn(async () => undefined)
    };
    const publisher = {
      send: jest.fn(async () => undefined)
    };

    const relay = new TestOutboxRelayService(repository, publisher);

    await relay.flushPending();

    expect(publisher.send).toHaveBeenNthCalledWith(
      1,
      'inventory-queue',
      expect.stringContaining('"type":"PAYMENT_FAILED"')
    );
    expect(publisher.send).toHaveBeenNthCalledWith(
      2,
      'order-queue',
      expect.stringContaining('"type":"PAYMENT_FAILED"')
    );
    expect(repository.markPublished).toHaveBeenCalledWith('outbox-1');
  });

  it('marks a record as failed after the third publish attempt errors', async () => {
    const repository = {
      getPending: jest.fn(async () => [
        {
          id: 'outbox-2',
          eventType: EventType.ORDER_CREATED,
          payload: createDomainEvent({
            id: 'order-created-1',
            type: EventType.ORDER_CREATED,
            aggregateId: 'order-2',
            payload: { orderId: 'order-2' }
          }),
          attempts: 2
        }
      ]),
      markPublished: jest.fn(async () => undefined),
      recordAttempt: jest.fn(async () => undefined),
      markFailed: jest.fn(async () => undefined)
    };
    const publisher = {
      send: jest.fn(async () => {
        throw new Error('SQS unavailable');
      })
    };

    const relay = new TestOutboxRelayService(repository, publisher);

    await relay.flushPending();

    expect(repository.markFailed).toHaveBeenCalledWith('outbox-2', 3, 'SQS unavailable');
    expect(repository.markPublished).not.toHaveBeenCalled();
  });

  it('records a retry attempt without failing the outbox entry before the third error', async () => {
    const repository = {
      getPending: jest.fn(async () => [
        {
          id: 'outbox-3',
          eventType: EventType.ORDER_CREATED,
          payload: createDomainEvent({
            id: 'order-created-2',
            type: EventType.ORDER_CREATED,
            aggregateId: 'order-3',
            payload: { orderId: 'order-3' }
          }),
          attempts: 0
        }
      ]),
      markPublished: jest.fn(async () => undefined),
      markFailed: jest.fn(async () => undefined),
      recordAttempt: jest.fn(async () => undefined)
    };
    const publisher = {
      send: jest.fn(async () => {
        throw new Error('temporary outage');
      })
    };

    const relay = new TestOutboxRelayService(repository as never, publisher);

    await relay.flushPending();

    expect(repository.recordAttempt).toHaveBeenCalledWith('outbox-3', 1, 'temporary outage');
    expect(repository.markFailed).not.toHaveBeenCalled();
    expect(repository.markPublished).not.toHaveBeenCalled();
  });
});
