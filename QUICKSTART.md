# Quick Start Guide

Get the Go Pick Up backend running in 5 minutes!

## Prerequisites

- Node.js 20+ installed
- MongoDB running (or use Docker)
- Redis running (or use Docker)

## Option 1: Docker (Easiest) 🐳

```bash
# 1. Clone and navigate to project
cd "/Users/Cyberkid/New backend"

# 2. Copy environment file
cp .env.example .env

# 3. Start everything with Docker
docker-compose up --build

# ✅ Server running at http://localhost:3000
```

That's it! MongoDB and Redis are included in docker-compose.

## Option 2: Local Development 💻

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Setup Environment
```bash
# Copy the example env file
cp .env.example .env

# Edit .env and update these for local development:
# MONGO_URI=mongodb://localhost:27017/gopickup
# REDIS_URL=redis://localhost:6379
```

### Step 3: Start MongoDB and Redis

**Using Docker:**
```bash
# MongoDB
docker run -d -p 27017:27017 --name mongo mongo:latest

# Redis
docker run -d -p 6379:6379 --name redis redis:alpine
```

**Or install locally:**
- MongoDB: https://www.mongodb.com/try/download/community
- Redis: https://redis.io/download

### Step 4: Start Development Server
```bash
npm run dev
```

✅ Server running at http://localhost:3000 with hot reload!

## Test the API

### 1. Health Check
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "uptime": 12.34,
  "timestamp": "2024-12-02T10:00:00.000Z"
}
```

### 2. Get Services (Public)
```bash
curl http://localhost:3000/api/services
```

### 3. Register a User
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

You'll get back a JWT token. Copy it!

### 4. Create a Booking (Protected)
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "type": "truck",
    "weight": 500,
    "pickupAddress": "123 Main St",
    "dropoffAddress": "456 Elm St",
    "date": "2024-12-15T10:00:00Z",
    "notes": "Fragile items"
  }'
```

## Seed Sample Data

```bash
npm run seed
```

This creates:
- 2 sample users
- 2 sample bookings

## Project Structure

```
src/
├── index.ts              # Main app entry point
├── socket.ts             # WebSocket configuration
├── models/               # Database models
│   ├── User.ts
│   ├── Booking.ts
│   └── Message.ts
├── routes/               # API endpoints
│   ├── auth.ts
│   ├── users.ts
│   ├── bookings.ts
│   ├── chat.ts
│   ├── maps.ts
│   ├── notifications.ts
│   └── services.ts
├── middleware/           # Custom middleware
│   ├── auth.ts
│   └── validate.ts
└── utils/                # Utilities
    ├── errorHandler.ts
    ├── cloudinary.ts
    └── redis.ts
```

## Common Commands

```bash
# Development (hot reload)
npm run dev

# Build TypeScript
npm run build

# Production mode
npm start

# Run tests
npm test

# Seed database
npm run seed

# Docker
docker-compose up --build
docker-compose down

# PM2 (production)
pm2 start ecosystem.config.js
pm2 logs
pm2 monit
```

## Environment Variables

Required variables in `.env`:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/gopickup
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_secret_key
```

Optional (for full functionality):
```env
GOOGLE_MAPS_KEY=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
FCM_SERVER_KEY=...
```

## API Endpoints

### Public
- `GET /health` - Health check
- `GET /api/services` - List services
- `GET /api/maps/geocode?address=...` - Geocode address
- `POST /api/auth/signup` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/google` - Google OAuth

### Protected (Require JWT)
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/avatar` - Upload avatar
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - List bookings
- `GET /api/bookings/:id` - Get booking
- `PUT /api/bookings/:id` - Update booking
- `GET /api/chat/:bookingId` - Chat history
- `POST /api/notifications/send` - Send notification

## WebSocket Events

Connect with JWT token:
```javascript
const socket = io('http://localhost:3000', {
  auth: { token: 'YOUR_JWT_TOKEN' }
});

// Join a booking room
socket.emit('join_booking', bookingId);

// Send message
socket.emit('send_message', {
  bookingId: '...',
  text: 'Hello!'
});

// Receive messages
socket.on('receive_message', (message) => {
  console.log(message);
});
```

## Troubleshooting

### Port 3000 already in use
```bash
# Find process
lsof -i :3000

# Kill it
kill -9 PID
```

### MongoDB connection error
```bash
# Check if MongoDB is running
docker ps | grep mongo

# Or for local install
brew services list | grep mongodb
```

### Redis connection error
```bash
# Check if Redis is running
docker ps | grep redis

# Or for local install
redis-cli ping
# Should return: PONG
```

### TypeScript errors
```bash
# Clean build
rm -rf dist node_modules
npm install
npm run build
```

## Next Steps

1. ✅ Read the full [README.md](./README.md) for detailed API docs
2. ✅ Check [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment
3. ✅ Review [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) for feature overview
4. ✅ Explore the code in `src/` directory
5. ✅ Test all endpoints with Postman or curl
6. ✅ Set up your external API keys (Google Maps, Cloudinary, etc.)

## Getting Help

- Check logs: `tail -f combined.log` or `pm2 logs`
- Review error logs: `tail -f error.log`
- Test health endpoint: `curl http://localhost:3000/health`
- Check MongoDB connection: `mongosh` or MongoDB Compass
- Check Redis connection: `redis-cli ping`

---

**Happy Coding! 🚀**

For questions or issues, review the comprehensive documentation in README.md
