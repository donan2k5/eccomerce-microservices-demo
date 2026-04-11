import { Module } from '@nestjs/common';
import { SQSClient } from '@aws-sdk/client-sqs';

import { createAwsClientConfig } from '../aws/aws-client.config';
import { AwsSqsReceiverService } from './aws-sqs-receiver.service';
import { SqsPublisherService } from './sqs-publisher.service';

@Module({
  providers: [
    {
      provide: SQSClient,
      useFactory: () => new SQSClient(createAwsClientConfig())
    },
    AwsSqsReceiverService,
    SqsPublisherService
  ],
  exports: [AwsSqsReceiverService, SqsPublisherService, SQSClient]
})
export class SqsModule {}
