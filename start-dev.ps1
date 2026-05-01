# Zap Development Start Script
# Copy this to PowerShell and run, or run directly

Write-Host "Starting Zap development environment..." -ForegroundColor Cyan

# Start Docker services
Write-Host "Starting Docker services..." -ForegroundColor Yellow
docker-compose up -d

# Wait for services
Write-Host "Waiting for services..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Services started:" -ForegroundColor Green
Write-Host "  API:        http://localhost:8080" -ForegroundColor Green
Write-Host "  MinIO:      http://localhost:9000" -ForegroundColor Green
Write-Host "  MinIO UI:   http://localhost:9001" -ForegroundColor Green
Write-Host "  Mailhog:    http://localhost:8025" -ForegroundColor Green
Write-Host "  PostgreSQL: localhost:5432" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "To start API, open a new terminal and run:" -ForegroundColor Yellow
Write-Host "  cd api" -ForegroundColor White
Write-Host "  .\gradlew bootRun" -ForegroundColor White