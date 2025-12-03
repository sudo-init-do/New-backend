#!/bin/bash

# Rollback script for failed deployments
# Usage: ./scripts/rollback.sh [version]

set -e

VERSION=${1:-"previous"}

echo "🔄 Starting rollback to version: $VERSION"

# Stop current containers
echo "🛑 Stopping current containers..."
docker-compose down

# Rollback to previous version
echo "⏮️  Rolling back to $VERSION..."
docker tag gopickup-api:$VERSION gopickup-api:latest

# Start containers
echo "▶️  Starting containers..."
docker-compose up -d

# Wait for health check
echo "⏳ Waiting for services..."
sleep 10

# Health check
HEALTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health)

if [ "$HEALTH_STATUS" -eq 200 ]; then
    echo "✅ Rollback successful!"
else
    echo "❌ Rollback failed! Health check returned: $HEALTH_STATUS"
    docker-compose logs api
    exit 1
fi

echo "🎉 Rollback completed!"
