import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { ImagesService } from './images.service';
import { PresignedUploadDto } from './image.dto';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post('presigned-url')
  async getPresignedUrl(@Body() body: PresignedUploadDto) {
    return this.imagesService.createPresignedUpload(body);
  }

  @Get(':key(*)')
  getPublicImageUrl(@Param('key') key: string) {
    return {
      url: this.imagesService.getPublicUrl(key)
    };
  }
}
