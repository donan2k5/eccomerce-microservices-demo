# Runtime Modes

This repository supports two infrastructure modes:

## 1. Real AWS

- Copy `.env.aws.example` to `.env`
- Use real AWS credentials, queue URLs, S3 buckets, and CloudFront/public asset URL
- Start PostgreSQL and Redis locally or point the apps to managed instances

## 2. Local Docker + LocalStack

- Copy `.env.local.example` to `.env`
- Start local infra:

```powershell
docker compose -f docker-compose.local.yml up -d
```

- Bootstrap local queues and buckets:

```powershell
./scripts/bootstrap-localstack.ps1
```

## Notes

- `AWS_ENDPOINT_URL` switches AWS SDK clients to LocalStack.
- `AWS_S3_FORCE_PATH_STYLE=true` is required for LocalStack S3.
- `PUBLIC_ASSET_BASE_URL` controls the public image URL returned by `image-service`.
