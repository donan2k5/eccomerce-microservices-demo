export interface AwsClientConfig {
  region: string;
  endpoint?: string;
  forcePathStyle?: boolean;
  credentials?: {
    accessKeyId: string;
    secretAccessKey: string;
  };
}

export function createAwsClientConfig(): AwsClientConfig {
  const endpoint = process.env.AWS_ENDPOINT_URL || undefined;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

  return {
    region: process.env.AWS_REGION || 'ap-southeast-1',
    endpoint,
    forcePathStyle: (process.env.AWS_S3_FORCE_PATH_STYLE || 'false').toLowerCase() === 'true',
    credentials:
      accessKeyId && secretAccessKey
        ? {
            accessKeyId,
            secretAccessKey
          }
        : undefined
  };
}
