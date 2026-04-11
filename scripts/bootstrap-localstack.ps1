$ErrorActionPreference = "Stop"

$env:AWS_ACCESS_KEY_ID = if ($env:AWS_ACCESS_KEY_ID) { $env:AWS_ACCESS_KEY_ID } else { "test" }
$env:AWS_SECRET_ACCESS_KEY = if ($env:AWS_SECRET_ACCESS_KEY) { $env:AWS_SECRET_ACCESS_KEY } else { "test" }
$env:AWS_DEFAULT_REGION = if ($env:AWS_DEFAULT_REGION) { $env:AWS_DEFAULT_REGION } else { "ap-southeast-1" }

$endpoint = if ($env:AWS_ENDPOINT_URL) { $env:AWS_ENDPOINT_URL } else { "http://localhost:4566" }

aws --endpoint-url $endpoint sqs create-queue --queue-name order-service-queue | Out-Null
aws --endpoint-url $endpoint sqs create-queue --queue-name inventory-service-queue | Out-Null
aws --endpoint-url $endpoint sqs create-queue --queue-name payment-service-queue | Out-Null

aws --endpoint-url $endpoint s3 mb s3://ecommerce-images
aws --endpoint-url $endpoint s3 mb s3://ecommerce-images-resized

Write-Host "LocalStack queues and buckets are ready."
