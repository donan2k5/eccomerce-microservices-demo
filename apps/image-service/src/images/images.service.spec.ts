import { ImagesService } from './images.service';

describe('ImagesService', () => {
  it('creates a presigned upload response with a generated storage key', async () => {
    const presigner = {
      signPut: jest.fn(async () => 'https://signed.example.com/upload')
    };
    const service = new ImagesService(presigner, 'https://cdn.example.com');

    const result = await service.createPresignedUpload({
      fileName: 'photo.png',
      contentType: 'image/png'
    });

    expect(result.uploadUrl).toBe('https://signed.example.com/upload');
    expect(result.key).toMatch(/^uploads\/\d{4}-\d{2}-\d{2}T/);
    expect(result.key).toMatch(/photo\.png$/);
  });

  it('builds the public CloudFront URL for an image key', () => {
    const presigner = {
      signPut: jest.fn(async () => 'https://signed.example.com/upload')
    };
    const service = new ImagesService(presigner, 'https://cdn.example.com');

    expect(service.getPublicUrl('uploads/example.jpg')).toBe(
      'https://cdn.example.com/uploads/example.jpg'
    );
  });
});
