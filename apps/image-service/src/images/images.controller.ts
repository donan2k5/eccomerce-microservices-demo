import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { ImagesService } from './images.service';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post('presigned-url')
  async getPresignedUrl(@Body() body: { fileName: string; contentType: string }) {
    return this.imagesService.createPresignedUpload(body);
  }

  @Get(':key')
  getPublicImageUrl(@Param('key') key: string) {
    return {
      url: this.imagesService.getPublicUrl(key)
    };
  }
}
