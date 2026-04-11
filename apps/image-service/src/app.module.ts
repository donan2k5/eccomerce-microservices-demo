import { Module } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { createAwsClientConfig } from '@shared';

import { ImagesController } from './images/images.controller';
import { ImagesService } from './images/images.service';

@Module({
  controllers: [ImagesController],
  providers: [
    {
      provide: S3Client,
      useFactory: () => new S3Client(createAwsClientConfig())
    },
    {
      provide: ImagesService,
      inject: [S3Client],
      useFactory: (client: S3Client) =>
        new ImagesService(
          {
            signPut: (key, contentType) =>
              getSignedUrl(
                client,
                new PutObjectCommand({
                  Bucket: process.env.S3_BUCKET_NAME,
                  Key: key,
                  ContentType: contentType
                }),
                { expiresIn: 300 }
              )
          },
          process.env.PUBLIC_ASSET_BASE_URL ||
            (process.env.CLOUDFRONT_DOMAIN
              ? `https://${process.env.CLOUDFRONT_DOMAIN}`
              : 'http://localhost:4566')
        )
    }
  ]
})
export class AppModule {}
