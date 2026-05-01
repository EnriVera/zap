# Zap Development Start Script for Podman
# Run with: podman play kube zap-compose.yaml
# Or use docker-compose compatible: docker-compose up -d

Write-Host "Starting Zap development environment with Podman..." -ForegroundColor Cyan

# Try podman-compose first, fallback to podman
$composeCmd = $null

if (Get-Command podman-compose -ErrorAction SilentlyContinue) {
    $composeCmd = "podman-compose"
} elseif (Get-Command docker-compose -ErrorAction SilentlyContinue) {
    $composeCmd = "docker-compose"
} else {
    Write-Host "No compose tool found. Trying podman directly..." -ForegroundColor Yellow
    podman run -d --name zap_postgres `
        -e POSTGRES_DB=zap `
        -e POSTGRES_USER=zap_user `
        -e POSTGRES_PASSWORD=zap_password `
        -p 5432:5432 `
        postgres:16-alpine

    podman run -d --name zap_minio `
        -e MINIO_ROOT_USER=minioadmin `
        -e MINIO_ROOT_PASSWORD=minioadmin `
        -p 9000:9000 `
        -p 9001:9001 `
        minio/minio server /data --console-address ":9001"

    podman run -d --name zap_mailhog `
        -p 1025:1025 `
        -p 8025:8025 `
        mailhog/mailhog

    Write-Host ""
    Write-Host "All services started!" -ForegroundColor Green
   Write-Host "========================================" -ForegroundColor Green
    Write-Host "  API:        http://localhost:8080" -ForegroundColor Green
    Write-Host "  MinIO:      http://localhost:9000" -ForegroundColor Green
    Write-Host "  MinIO UI:   http://localhost:9001" -ForegroundColor Green
    Write-Host "  Mailhog:    http://localhost:8025" -ForegroundColor Green
    Write-Host "  PostgreSQL: localhost:5432" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    exit
}

if ($composeCmd) {
    & $composeCmd up -d
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Services started:" -ForegroundColor Green
Write-Host "  API:        http://localhost:8080" -ForegroundColor Green
Write-Host "  MinIO:      http://localhost:9000" -ForegroundColor Green
Write-Host "  MinIO UI:   http://localhost:9001" -ForegroundColor Green
Write-Host "  Mailhog:    http://localhost:8025" -ForegroundColor Green
Write-Host "  PostgreSQL: localhost:5432" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green