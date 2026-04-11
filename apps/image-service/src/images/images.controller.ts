import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import type { Request } from 'express';

import { ImagesService } from './images.service';
import { PresignedUploadDto } from './image.dto';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post('presigned-url')
  async getPresignedUrl(@Body() body: PresignedUploadDto) {
    return this.imagesService.createPresignedUpload(body);
  }

  @Get('*')
  getPublicImageUrl(@Req() req: Request) {
    // Strip leading '/images/' to get the S3 key
    const key = req.path.replace(/^\/images\//, '');
    return { url: this.imagesService.getPublicUrl(key) };
  }
}
