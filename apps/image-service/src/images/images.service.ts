import { Injectable } from '@nestjs/common';

export interface UploadSignerPort {
  signPut(key: string, contentType: string): Promise<string>;
}

@Injectable()
export class ImagesService {
  constructor(
    private readonly presigner: UploadSignerPort,
    private readonly publicAssetBaseUrl: string
  ) {}

  async createPresignedUpload(input: { fileName: string; contentType: string }) {
    const key = `uploads/${new Date().toISOString()}-${input.fileName}`;
    return {
      key,
      uploadUrl: await this.presigner.signPut(key, input.contentType)
    };
  }

  getPublicUrl(key: string): string {
    return `${this.publicAssetBaseUrl.replace(/\/$/, '')}/${key}`;
  }
}
