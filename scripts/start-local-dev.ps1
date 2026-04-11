$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $root ".env"

if (-not (Test-Path $envFile)) {
  throw ".env not found at $envFile"
}

Get-Content $envFile | ForEach-Object {
  if ($_ -match '^\s*$' -or $_ -match '^\s*#') {
    return
  }

  $parts = $_ -split '=', 2
  if ($parts.Length -eq 2) {
    [System.Environment]::SetEnvironmentVariable($parts[0], $parts[1], "Process")
  }
}

$dockerBin = "C:\Program Files\Docker\Docker\resources\bin"
$env:Path += ";$dockerBin"

Push-Location $root

docker compose -f docker-compose.local.yml up -d
& "$PSScriptRoot\bootstrap-localstack.ps1"

$services = @(
  @{ Name = "user-service"; Command = "npm run start:user" },
  @{ Name = "product-service"; Command = "npm run start:product" },
  @{ Name = "cart-service"; Command = "npm run start:cart" },
  @{ Name = "order-service"; Command = "npm run start:order" },
  @{ Name = "inventory-service"; Command = "npm run start:inventory" },
  @{ Name = "payment-service"; Command = "npm run start:payment" },
  @{ Name = "image-service"; Command = "npm run start:image" }
)

foreach ($service in $services) {
  Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$root'; Get-Content '.env' | ForEach-Object { if (`$_ -match '^\s*$' -or `$_ -match '^\s*#') { return }; `$parts = `$_ -split '=', 2; if (`$parts.Length -eq 2) { [System.Environment]::SetEnvironmentVariable(`$parts[0], `$parts[1], 'Process') } }; $($service.Command)"
  ) -WindowStyle Normal
}

Start-Process powershell -ArgumentList @(
  "-NoExit",
  "-Command",
  "Set-Location '$root\frontend'; Get-Content '.env' | ForEach-Object { if (`$_ -match '^\s*$' -or `$_ -match '^\s*#') { return }; `$parts = `$_ -split '=', 2; if (`$parts.Length -eq 2) { [System.Environment]::SetEnvironmentVariable(`$parts[0], `$parts[1], 'Process') } }; npm run dev"
) -WindowStyle Normal

Pop-Location

Write-Host "Local stack started. Frontend should be available at http://localhost:3000"
