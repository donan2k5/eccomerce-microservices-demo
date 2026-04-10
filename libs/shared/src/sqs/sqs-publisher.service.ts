import { Injectable } from '@nestjs/common';
import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';

@Injectable()
export class SqsPublisherService {
  constructor(private readonly client: SQSClient) {}

  async send(queueUrl: string, messageBody: string): Promise<void> {
    await this.client.send(
      new SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: messageBody
      })
    );
  }
}
