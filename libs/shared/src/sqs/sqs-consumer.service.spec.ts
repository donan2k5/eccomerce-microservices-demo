import { EventType, createDomainEvent } from '@shared/events';

import { SqsConsumerService } from './sqs-consumer.service';

describe('SqsConsumerService', () => {
  it('skips duplicate events and deletes the SQS message', async () => {
    const sqsClient = {
      receive: jest.fn(async () => [
        {
          receiptHandle: 'receipt-1',
          body: JSON.stringify(
            createDomainEvent({
              id: 'event-1',
              type: EventType.ORDER_CREATED,
              aggregateId: 'order-1',
              payload: { orderId: 'order-1' }
            })
          )
        }
      ]),
      delete: jest.fn(async () => undefined)
    };
    const processedEvents = {
      has: jest.fn(async () => true),
      save: jest.fn(async () => undefined)
    };
    const handler = jest.fn(async () => undefined);

    const consumer = new SqsConsumerService(sqsClient, processedEvents);

    await consumer.pollQueue('queue-url', handler);

    expect(handler).not.toHaveBeenCalled();
    expect(processedEvents.save).not.toHaveBeenCalled();
    expect(sqsClient.delete).toHaveBeenCalledWith('queue-url', 'receipt-1');
  });

  it('records the event id and deletes the message after successful handling', async () => {
    const sqsClient = {
      receive: jest.fn(async () => [
        {
          receiptHandle: 'receipt-2',
          body: JSON.stringify(
            createDomainEvent({
              id: 'event-2',
              type: EventType.PAYMENT_COMPLETED,
              aggregateId: 'payment-1',
              payload: { orderId: 'order-1' }
            })
          )
        }
      ]),
      delete: jest.fn(async () => undefined)
    };
    const processedEvents = {
      has: jest.fn(async () => false),
      save: jest.fn(async () => undefined)
    };
    const handler = jest.fn(async () => undefined);

    const consumer = new SqsConsumerService(sqsClient, processedEvents);

    await consumer.pollQueue('queue-url', handler);

    expect(handler).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'event-2',
        type: EventType.PAYMENT_COMPLETED
      })
    );
    expect(processedEvents.save).toHaveBeenCalledWith('event-2', EventType.PAYMENT_COMPLETED);
    expect(sqsClient.delete).toHaveBeenCalledWith('queue-url', 'receipt-2');
  });

  it('does not delete the message when the handler fails', async () => {
    const sqsClient = {
      receive: jest.fn(async () => [
        {
          receiptHandle: 'receipt-3',
          body: JSON.stringify(
            createDomainEvent({
              id: 'event-3',
              type: EventType.PAYMENT_FAILED,
              aggregateId: 'payment-2',
              payload: { orderId: 'order-2' }
            })
          )
        }
      ]),
      delete: jest.fn(async () => undefined)
    };
    const processedEvents = {
      has: jest.fn(async () => false),
      save: jest.fn(async () => undefined)
    };
    const handler = jest.fn(async () => {
      throw new Error('processing failed');
    });

    const consumer = new SqsConsumerService(sqsClient, processedEvents);

    await consumer.pollQueue('queue-url', handler);

    expect(processedEvents.save).not.toHaveBeenCalled();
    expect(sqsClient.delete).not.toHaveBeenCalled();
  });
});
