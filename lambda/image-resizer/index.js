const { S3Client, GetObjectCommand, PutObjectCommand } = require('@aws-sdk/client-s3');
const sharp = require('sharp');

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.AWS_ENDPOINT_URL || undefined,
  forcePathStyle: (process.env.AWS_S3_FORCE_PATH_STYLE || 'false').toLowerCase() === 'true',
  credentials:
    process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
      ? {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
        }
      : undefined
});

async function streamToBuffer(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  return Buffer.concat(chunks);
}

exports.handler = async (event) => {
  const key = decodeURIComponent(event.Records[0].s3.object.key.replace(/\+/g, ' '));
  const sourceBucket = process.env.S3_BUCKET_NAME;
  const resizedBucket = process.env.S3_RESIZED_BUCKET;

  const source = await s3.send(
    new GetObjectCommand({
      Bucket: sourceBucket,
      Key: key
    })
  );

  const resized = await sharp(await streamToBuffer(source.Body))
    .resize(800, 800, { fit: 'inside' })
    .jpeg()
    .toBuffer();

  await s3.send(
    new PutObjectCommand({
      Bucket: resizedBucket,
      Key: key,
      Body: resized,
      ContentType: 'image/jpeg'
    })
  );

  return {
    statusCode: 200,
    body: JSON.stringify({ key })
  };
};
