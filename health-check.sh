#!/bin/bash

# Go Pick Up Backend - Docker Health Check Script

echo "======================================"
echo "Go Pick Up Backend - Health Check"
echo "======================================"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running"
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Check container status
echo "Container Status:"
echo "----------------"
docker-compose ps

echo ""
echo "Health Checks:"
echo "-------------"

# Check MongoDB health
MONGO_HEALTH=$(docker inspect --format='{{.State.Health.Status}}' gopickup-mongo 2>/dev/null || echo "not found")
echo "MongoDB: $MONGO_HEALTH"

# Check Redis health
REDIS_HEALTH=$(docker inspect --format='{{.State.Health.Status}}' gopickup-redis 2>/dev/null || echo "not found")
echo "Redis: $REDIS_HEALTH"

# Check API health
API_HEALTH=$(docker inspect --format='{{.State.Health.Status}}' gopickup-api 2>/dev/null || echo "not found")
echo "API: $API_HEALTH"

echo ""

# Test API endpoint
echo "Testing API Endpoint:"
echo "--------------------"
if curl -f http://localhost:3000/health 2>/dev/null; then
    echo ""
    echo "✅ API is responding"
else
    echo "❌ API is not responding"
fi

echo ""
echo "======================================"
echo "To view logs:"
echo "  docker-compose logs -f"
echo ""
echo "To stop:"
echo "  docker-compose down"
echo "======================================"
