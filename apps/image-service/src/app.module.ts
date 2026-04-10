import { Module } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { ImagesController } from './images/images.controller';
import { ImagesService } from './images/images.service';

@Module({
  controllers: [ImagesController],
  providers: [
    {
      provide: S3Client,
      useFactory: () =>
        new S3Client({
          region: process.env.AWS_REGION
        })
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
          process.env.CLOUDFRONT_DOMAIN || 'localhost'
        )
    }
  ]
})
export class AppModule {}
