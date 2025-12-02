# API Keys Quick Reference

## Services You Need API Keys For

### 1. REQUIRED (To Run the App)

**MongoDB** - Database
- Local: `mongodb://localhost:27017/gopickup`
- Cloud: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Free tier: 512MB)

**Redis** - Caching
- Local: `redis://localhost:6379`
- Cloud: [Redis Cloud](https://redis.com/try-free/) (Free tier: 30MB)

**JWT Secret** - Authentication
- Generate: `openssl rand -base64 32`
- Must be strong and random

### 2. OPTIONAL (For Full Features)

**Google Maps API** - Address geocoding
- Get key: [Google Cloud Console](https://console.cloud.google.com/)
- Enable: Geocoding API
- Cost: Free $200/month credit
- Skip if: You don't need address → coordinates conversion

**Cloudinary** - Image uploads (profile pictures)
- Sign up: [Cloudinary](https://cloudinary.com/)
- Free tier: 25GB storage
- Skip if: You don't need file uploads

**Firebase FCM** - Push notifications
- Setup: [Firebase Console](https://console.firebase.google.com/)
- Cost: Free unlimited
- Skip if: You don't need push notifications

**Google OAuth** - Social login
- Setup: [Google Cloud Console](https://console.cloud.google.com/)
- Cost: Free
- Skip if: Email/password login is enough

## Quick Setup (Minimum)

For local development with Docker:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://mongo:27017/gopickup
REDIS_URL=redis://redis:6379
JWT_SECRET=your_generated_secret_here
```

Then run:
```bash
docker-compose up --build
```

MongoDB and Redis are included in Docker!

## Quick Setup (Full Features)

1. **MongoDB Atlas** (5 min)
   - Sign up → Create cluster → Get connection string

2. **Redis Cloud** (3 min)
   - Sign up → Create database → Get connection URL

3. **Google Cloud** (10 min)
   - Create project → Enable Geocoding API → Create API key
   - Setup OAuth → Get Client ID & Secret

4. **Cloudinary** (3 min)
   - Sign up → Copy cloud name, API key, API secret

5. **Firebase** (5 min)
   - Create project → Enable FCM → Get server key

Total time: ~30 minutes for all services

## What Can You Skip?

**For MVP/Testing:**
- Use Docker (includes MongoDB + Redis)
- Skip Google Maps (geocoding won't work)
- Skip Cloudinary (file uploads won't work)
- Skip Firebase (push notifications won't work)
- Skip Google OAuth (only email/password login)

**You can add these later!**

## See Full Guide

For detailed step-by-step instructions, see:
- [API_KEYS_SETUP.md](./API_KEYS_SETUP.md)
