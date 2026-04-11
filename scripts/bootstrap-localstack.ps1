$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$dockerBin = "C:\Program Files\Docker\Docker\resources\bin"
$env:Path += ";$dockerBin"

Push-Location $root

docker compose -f docker-compose.local.yml exec -T localstack awslocal sqs create-queue --queue-name order-service-queue | Out-Null
docker compose -f docker-compose.local.yml exec -T localstack awslocal sqs create-queue --queue-name inventory-service-queue | Out-Null
docker compose -f docker-compose.local.yml exec -T localstack awslocal sqs create-queue --queue-name payment-service-queue | Out-Null

docker compose -f docker-compose.local.yml exec -T localstack awslocal s3 mb s3://ecommerce-images
docker compose -f docker-compose.local.yml exec -T localstack awslocal s3 mb s3://ecommerce-images-resized

Pop-Location

Write-Host "LocalStack queues and buckets are ready."
