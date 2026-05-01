#!/bin/bash
# Zap Development Start Script
# Usage: ./start-dev.sh

echo "Starting Zap development environment..."

# Start Docker services
echo "Starting Docker services..."
docker-compose up -d

# Wait for services to be ready
echo "Waiting for services..."
sleep 5

# Load environment variables for bash
export MAIL_HOST=localhost
export MAIL_PORT=1025
export MAIL_USERNAME=
export MAIL_PASSWORD=
export AWS_ENDPOINT=http://localhost:9000
export AWS_ACCESS_KEY=minioadmin
export AWS_SECRET_KEY=minioadmin
export S3_BUCKET=zap-files
export JWT_SECRET=zap-secret-key-minimo-256-bits-para-firmar-tokens

# Create MinIO bucket if not exists
echo "Ensuring MinIO bucket exists..."
docker exec zap_minio mc mb local/zap-files --ignore-existing 2>/dev/null || true

echo ""
echo "========================================"
echo "Services started:"
echo "  API:        http://localhost:8080"
echo "  MinIO:      http://localhost:9000"
echo "  MinIO UI:   http://localhost:9001"
echo "  Mailhog:    http://localhost:8025"
echo "  PostgreSQL: localhost:5432"
echo "========================================"
echo ""
echo "To start API:"
echo "  cd api"
echo "  ./gradlew bootRun"
echo ""