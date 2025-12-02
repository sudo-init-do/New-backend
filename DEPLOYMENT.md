# Deployment Checklist

## Pre-Deployment

### 1. Environment Configuration
- [ ] Copy `.env.example` to `.env`
- [ ] Set strong `JWT_SECRET` (use: `openssl rand -base64 32`)
- [ ] Configure MongoDB connection string (`MONGO_URI`)
- [ ] Configure Redis connection string (`REDIS_URL`)
- [ ] Add Google Maps API key (`GOOGLE_MAPS_KEY`)
- [ ] Add Cloudinary credentials (CLOUD_NAME, API_KEY, API_SECRET)
- [ ] Add Firebase Admin credentials (`FCM_SERVER_KEY`)
- [ ] Add Google OAuth credentials (CLIENT_ID, CLIENT_SECRET)
- [ ] Set `NODE_ENV=production`

### 2. Database Setup
- [ ] MongoDB instance running (local, Atlas, or Docker)
- [ ] Redis instance running (local, Redis Cloud, or Docker)
- [ ] Run database seed script: `npm run seed` (optional)
- [ ] Verify database indexes are created

### 3. Build & Test
- [ ] Run `npm install` to install dependencies
- [ ] Run `npm run build` to compile TypeScript
- [ ] Verify build output in `dist/` directory
- [ ] Run `npm test` to execute tests
- [ ] Test health endpoint: `curl http://localhost:3000/health`

### 4. Security Review
- [ ] All sensitive data in `.env` file (not committed to git)
- [ ] `.gitignore` includes `.env`, `node_modules/`, `dist/`
- [ ] Rate limiting configured (currently 100 req/min)
- [ ] CORS origins configured for production
- [ ] Helmet security headers enabled
- [ ] JWT expiration set appropriately (currently 30 days)
- [ ] Password hashing with bcrypt (salt rounds: 10)

## Deployment Options

### Option 1: Docker Deployment

#### Local Docker
```bash
docker-compose up --build
```

#### Production Docker
```bash
# Build image
docker build -t go-pickup-api:latest .

# Run with environment file
docker run -d \
  --name go-pickup-api \
  -p 3000:3000 \
  --env-file .env \
  go-pickup-api:latest
```

**Checklist:**
- [ ] Docker and Docker Compose installed
- [ ] `.env` file configured
- [ ] MongoDB and Redis services accessible
- [ ] Port 3000 available
- [ ] Container health checks passing

### Option 2: PM2 Deployment (Recommended for VPS)

```bash
# Install PM2 globally
npm install -g pm2

# Build the project
npm run build

# Start with PM2
pm2 start ecosystem.config.js --env production

# Save PM2 process list
pm2 save

# Setup PM2 to start on system boot
pm2 startup
```

**Checklist:**
- [ ] Node.js 20+ installed
- [ ] PM2 installed globally
- [ ] Build completed successfully
- [ ] MongoDB and Redis accessible
- [ ] PM2 process running: `pm2 status`
- [ ] PM2 logs clean: `pm2 logs`
- [ ] PM2 startup configured for auto-restart

### Option 3: Cloud Platform Deployment

#### DigitalOcean App Platform
1. Connect GitHub repository
2. Set environment variables in dashboard
3. Configure build command: `npm run build`
4. Configure run command: `npm start`
5. Add MongoDB and Redis as managed databases

**Checklist:**
- [ ] Repository connected
- [ ] Environment variables set
- [ ] Build and run commands configured
- [ ] Database connections configured
- [ ] Health checks enabled

#### AWS (ECS/Elastic Beanstalk/EC2)
1. Create ECR repository and push Docker image
2. Create ECS task definition
3. Configure environment variables
4. Set up load balancer
5. Configure auto-scaling

**Checklist:**
- [ ] Docker image built and pushed
- [ ] Task definition created
- [ ] Environment variables configured
- [ ] Load balancer configured
- [ ] Auto-scaling policies set

#### Heroku
```bash
# Login to Heroku
heroku login

# Create app
heroku create go-pickup-api

# Add MongoDB addon
heroku addons:create mongolab

# Add Redis addon
heroku addons:create heroku-redis

# Set environment variables
heroku config:set JWT_SECRET=your_secret
heroku config:set GOOGLE_MAPS_KEY=your_key
# ... set all other env vars

# Deploy
git push heroku main
```

**Checklist:**
- [ ] Heroku CLI installed
- [ ] App created
- [ ] Addons provisioned
- [ ] Environment variables set
- [ ] Procfile created (if needed)
- [ ] Deployment successful

#### Railway
1. Connect GitHub repository
2. Add environment variables
3. Deploy automatically on push

**Checklist:**
- [ ] Repository connected
- [ ] Environment variables set
- [ ] Deployment successful
- [ ] Custom domain configured (optional)

## Post-Deployment

### 1. Verification
- [ ] Health check endpoint responding: `GET /health`
- [ ] API endpoints accessible
- [ ] Authentication working (signup/login)
- [ ] Database connections stable
- [ ] Redis connection stable
- [ ] Socket.io connections working
- [ ] File uploads to Cloudinary working
- [ ] Google Maps geocoding working

### 2. Monitoring Setup
- [ ] Set up logging aggregation (Papertrail, Loggly, etc.)
- [ ] Configure error tracking (Sentry, Rollbar, etc.)
- [ ] Set up uptime monitoring (UptimeRobot, Pingdom, etc.)
- [ ] Configure performance monitoring (New Relic, DataDog, etc.)
- [ ] Set up alerts for errors and downtime

### 3. Performance Optimization
- [ ] Enable gzip compression
- [ ] Configure CDN for static assets (if any)
- [ ] Optimize database queries
- [ ] Set up database connection pooling
- [ ] Configure Redis caching strategy
- [ ] Enable PM2 cluster mode (for multi-core)

### 4. Security Hardening
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall rules
- [ ] Set up DDoS protection
- [ ] Enable database encryption at rest
- [ ] Configure backup strategy
- [ ] Set up rate limiting per user (in addition to IP)
- [ ] Implement API key rotation policy

### 5. Documentation
- [ ] Update README with production URL
- [ ] Document deployment process
- [ ] Create runbook for common issues
- [ ] Document environment variables
- [ ] Create API documentation (Swagger/Postman)

## Testing Production

### API Tests
```bash
# Health check
curl https://your-domain.com/health

# Register user
curl -X POST https://your-domain.com/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"test123"}'

# Login
curl -X POST https://your-domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Get services (public)
curl https://your-domain.com/api/services

# Get profile (protected - use token from login)
curl https://your-domain.com/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### WebSocket Test
```javascript
const io = require('socket.io-client');
const socket = io('https://your-domain.com', {
  auth: { token: 'YOUR_JWT_TOKEN' }
});

socket.on('connect', () => {
  console.log('Connected!');
  socket.emit('join_booking', 'booking_id_here');
});
```

## Rollback Plan

### Docker
```bash
# Stop current container
docker stop go-pickup-api

# Start previous version
docker run -d --name go-pickup-api go-pickup-api:previous
```

### PM2
```bash
# Stop current process
pm2 stop go-pickup-api

# Checkout previous version
git checkout previous-commit

# Rebuild
npm run build

# Restart
pm2 restart go-pickup-api
```

## Maintenance

### Regular Tasks
- [ ] Monitor logs daily
- [ ] Review error reports
- [ ] Check database performance
- [ ] Update dependencies monthly: `npm outdated`
- [ ] Security audit: `npm audit`
- [ ] Backup database regularly
- [ ] Review and rotate API keys quarterly

### Scaling Checklist
- [ ] Monitor CPU and memory usage
- [ ] Set up horizontal scaling (multiple instances)
- [ ] Configure load balancer
- [ ] Implement database replication
- [ ] Set up Redis cluster
- [ ] Optimize slow queries
- [ ] Implement caching strategy

---

## Quick Commands Reference

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start

# Docker
docker-compose up -d

# PM2
pm2 start ecosystem.config.js
pm2 monit
pm2 logs
pm2 restart all
pm2 stop all

# Database
npm run seed

# Tests
npm test

# Logs
tail -f combined.log
tail -f error.log
```

---

**Last Updated**: 2024-12-02
**Version**: 1.0.0
**Status**: Production Ready ✅
