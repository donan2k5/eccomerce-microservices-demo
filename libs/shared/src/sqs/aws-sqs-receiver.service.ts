import { DeleteMessageCommand, ReceiveMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { Injectable } from '@nestjs/common';

import type { ReceivedSqsMessage, SqsReceiverClient } from './sqs-consumer.service';

@Injectable()
export class AwsSqsReceiverService implements SqsReceiverClient {
  constructor(private readonly client: SQSClient) {}

  async receive(queueUrl: string): Promise<ReceivedSqsMessage[]> {
    const response = await this.client.send(
      new ReceiveMessageCommand({
        QueueUrl: queueUrl,
        MaxNumberOfMessages: 10,
        WaitTimeSeconds: 20
      })
    );

    return (response.Messages || []).map((message) => ({
      receiptHandle: message.ReceiptHandle || '',
      body: message.Body || '{}'
    }));
  }

  async delete(queueUrl: string, receiptHandle: string): Promise<void> {
    await this.client.send(
      new DeleteMessageCommand({
        QueueUrl: queueUrl,
        ReceiptHandle: receiptHandle
      })
    );
  }
}
