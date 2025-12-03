#!/bin/bash

# Deployment script for CI/CD
# This script is called by GitHub Actions to deploy the application

set -e

echo "🚀 Starting deployment..."

# Pull latest Docker images
echo "📦 Pulling latest images..."
docker-compose pull

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Start new containers
echo "▶️  Starting new containers..."
docker-compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be healthy..."
timeout 60 bash -c 'until docker-compose ps | grep -q "healthy"; do sleep 2; done'

# Run database migrations (if any)
if [ -f "migrations/run.sh" ]; then
    echo "🔄 Running database migrations..."
    docker-compose exec -T api npm run migrate
fi

# Health check
echo "🏥 Running health check..."
sleep 5
HEALTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health)

if [ "$HEALTH_STATUS" -eq 200 ]; then
    echo "✅ Deployment successful! Health check passed."
else
    echo "❌ Deployment failed! Health check returned status: $HEALTH_STATUS"
    docker-compose logs api
    exit 1
fi

# Clean up old images
echo "🧹 Cleaning up old images..."
docker image prune -f

echo "🎉 Deployment completed successfully!"
