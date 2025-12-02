# Docker Setup Guide

## Overview

This project includes comprehensive Docker support with health checks for all services.

## Files

- `Dockerfile` - Multi-stage build for production
- `docker-compose.yml` - Development environment
- `docker-compose.prod.yml` - Production environment
- `.dockerignore` - Optimize Docker build
- `health-check.sh` - Health check script

## Development Setup

### Quick Start

```bash
# Start all services
docker-compose up --build

# Start in detached mode
docker-compose up --build -d

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f api
docker-compose logs -f mongo
docker-compose logs -f redis
```

### Health Checks

All services include health checks:

**MongoDB**
- Test: `mongosh --eval "db.adminCommand('ping')"`
- Interval: 10s
- Timeout: 5s
- Retries: 5
- Start period: 20s

**Redis**
- Test: `redis-cli ping`
- Interval: 10s
- Timeout: 5s
- Retries: 5
- Start period: 10s

**API**
- Test: `curl -f http://localhost:3000/health`
- Interval: 30s
- Timeout: 10s
- Retries: 3
- Start period: 40s

### Check Health Status

```bash
# Run health check script
./health-check.sh

# Or manually check
docker-compose ps
docker inspect --format='{{.State.Health.Status}}' gopickup-mongo
docker inspect --format='{{.State.Health.Status}}' gopickup-redis
docker inspect --format='{{.State.Health.Status}}' gopickup-api
```

### Service Dependencies

The API service waits for MongoDB and Redis to be healthy before starting:

```yaml
depends_on:
  mongo:
    condition: service_healthy
  redis:
    condition: service_healthy
```

## Production Setup

### Using Production Compose

```bash
# Create .env file with production values
cp .env.example .env
# Edit .env with production credentials

# Start production stack
docker-compose -f docker-compose.prod.yml up --build -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

### Production Environment Variables

Required in `.env`:

```env
JWT_SECRET=<strong-secret-key>
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=<strong-password>
REDIS_PASSWORD=<strong-password>
GOOGLE_MAPS_KEY=<your-key>
CLOUDINARY_CLOUD_NAME=<your-cloud>
CLOUDINARY_API_KEY=<your-key>
CLOUDINARY_API_SECRET=<your-secret>
GOOGLE_CLIENT_ID=<your-client-id>
GOOGLE_CLIENT_SECRET=<your-client-secret>
FCM_SERVER_KEY=<your-fcm-key>
```

### Production Features

- **Restart Policy**: `unless-stopped` for all services
- **Authentication**: MongoDB and Redis require passwords
- **Persistent Volumes**: Data persists across restarts
- **Health Checks**: All services monitored
- **Network Isolation**: Services on private network

## Container Management

### Start/Stop

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v

# Restart specific service
docker-compose restart api
```

### View Status

```bash
# List containers
docker-compose ps

# View resource usage
docker stats

# Inspect container
docker inspect gopickup-api
```

### Access Services

```bash
# Access MongoDB shell
docker exec -it gopickup-mongo mongosh

# Access Redis CLI
docker exec -it gopickup-redis redis-cli

# Access API container shell
docker exec -it gopickup-api sh
```

### Logs

```bash
# All logs
docker-compose logs -f

# Last 100 lines
docker-compose logs --tail=100

# Specific service
docker-compose logs -f api

# Since timestamp
docker-compose logs --since 2024-12-02T10:00:00
```

## Data Persistence

### Volumes

Data is persisted in Docker volumes:

```bash
# List volumes
docker volume ls

# Inspect volume
docker volume inspect gopickup_mongo-data

# Backup MongoDB data
docker run --rm -v gopickup_mongo-data:/data -v $(pwd):/backup \
  alpine tar czf /backup/mongo-backup.tar.gz /data

# Restore MongoDB data
docker run --rm -v gopickup_mongo-data:/data -v $(pwd):/backup \
  alpine tar xzf /backup/mongo-backup.tar.gz -C /
```

## Networking

All services are on the `gopickup-network` bridge network.

```bash
# Inspect network
docker network inspect gopickup_gopickup-network

# Test connectivity
docker exec gopickup-api ping mongo
docker exec gopickup-api ping redis
```

## Troubleshooting

### Container won't start

```bash
# Check logs
docker-compose logs api

# Check health
docker inspect --format='{{.State.Health}}' gopickup-api

# Rebuild
docker-compose build --no-cache api
docker-compose up -d api
```

### Database connection issues

```bash
# Check MongoDB is healthy
docker-compose ps mongo

# Test MongoDB connection
docker exec gopickup-mongo mongosh --eval "db.adminCommand('ping')"

# Check Redis
docker exec gopickup-redis redis-cli ping
```

### Port conflicts

```bash
# Check what's using port 3000
lsof -i :3000

# Change port in docker-compose.yml
ports:
  - "3001:3000"  # Map to different host port
```

### Clean slate

```bash
# Stop everything
docker-compose down

# Remove all containers, networks, volumes
docker-compose down -v

# Remove images
docker rmi $(docker images -q gopickup*)

# Start fresh
docker-compose up --build
```

## Performance Optimization

### Build Optimization

The Dockerfile uses multi-stage builds:

1. **Builder stage**: Installs all dependencies and builds TypeScript
2. **Production stage**: Only copies production dependencies and built files

### Volume Mounts

Development uses volume mounts for hot reload:

```yaml
volumes:
  - .:/app
  - /app/node_modules  # Prevents overwriting node_modules
```

### Resource Limits

Add resource limits in production:

```yaml
deploy:
  resources:
    limits:
      cpus: '1.0'
      memory: 1G
    reservations:
      cpus: '0.5'
      memory: 512M
```

## Monitoring

### Health Check Endpoint

```bash
# Check API health
curl http://localhost:3000/health

# Expected response
{
  "status": "ok",
  "uptime": 12345.67,
  "timestamp": "2024-12-02T10:00:00.000Z"
}
```

### Container Health

```bash
# Watch health status
watch -n 5 'docker-compose ps'

# Continuous health monitoring
while true; do
  ./health-check.sh
  sleep 30
done
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Docker Build

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build Docker image
        run: docker build -t gopickup-api .
      - name: Run health check
        run: |
          docker-compose up -d
          sleep 30
          curl -f http://localhost:3000/health
```

## Security Best Practices

1. **Never commit .env files**
2. **Use strong passwords in production**
3. **Keep images updated**: `docker-compose pull`
4. **Scan for vulnerabilities**: `docker scan gopickup-api`
5. **Use secrets management** in production
6. **Limit container privileges**
7. **Use read-only file systems** where possible

## Quick Reference

```bash
# Development
docker-compose up --build          # Start with build
docker-compose down                # Stop
docker-compose logs -f api         # View logs
./health-check.sh                  # Check health

# Production
docker-compose -f docker-compose.prod.yml up -d
docker-compose -f docker-compose.prod.yml ps
docker-compose -f docker-compose.prod.yml logs -f

# Maintenance
docker-compose restart api         # Restart service
docker-compose exec api sh         # Shell access
docker system prune -a             # Clean up
```

## Next Steps

1. Set up proper environment variables
2. Configure external API keys
3. Set up monitoring and alerting
4. Implement backup strategy
5. Configure reverse proxy (nginx)
6. Set up SSL/TLS certificates
7. Implement log aggregation
