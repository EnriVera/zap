Write-Host "Starting Zap with local profile..." -ForegroundColor Cyan
cd E:\zap\api
.\gradlew bootRun --args="--spring.profiles.active=local"