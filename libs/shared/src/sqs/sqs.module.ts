import { Module } from '@nestjs/common';
import { SQSClient } from '@aws-sdk/client-sqs';

import { SqsPublisherService } from './sqs-publisher.service';

@Module({
  providers: [
    {
      provide: SQSClient,
      useFactory: () =>
        new SQSClient({
          region: process.env.AWS_REGION
        })
    },
    SqsPublisherService
  ],
  exports: [SqsPublisherService, SQSClient]
})
export class SqsModule {}
