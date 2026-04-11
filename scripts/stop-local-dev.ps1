$dockerBin = "C:\Program Files\Docker\Docker\resources\bin"
$env:Path += ";$dockerBin"

$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
docker compose -f docker-compose.local.yml down
Pop-Location

Write-Host "Local Docker infra stopped. App terminals remain open until you close them."
