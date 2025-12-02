# API Keys and Service Providers Setup Guide

## Required Services and API Keys

This document explains what each service is for and how to get the API keys.

## Overview

The Go Pick Up backend integrates with several external services. Here's what you need:

| Service | Purpose | Required? | Cost |
|---------|---------|-----------|------|
| MongoDB | Database | Yes | Free tier available |
| Redis | Caching/Sessions | Yes | Free tier available |
| Google Maps API | Geocoding addresses | Optional | Free tier (limited) |
| Cloudinary | Image/file uploads | Optional | Free tier available |
| Firebase (FCM) | Push notifications | Optional | Free tier available |
| Google OAuth | Social login | Optional | Free |

## 1. MongoDB (Database)

### Local Development
```env
MONGO_URI=mongodb://localhost:27017/gopickup
```

### Cloud (MongoDB Atlas) - Recommended for Production

**Setup Steps:**

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new cluster (Free M0 tier available)
4. Click "Connect" → "Connect your application"
5. Copy the connection string

**Environment Variable:**
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/gopickup?retryWrites=true&w=majority
```

**Cost:** Free tier includes 512MB storage

---

## 2. Redis (Caching)

### Local Development
```env
REDIS_URL=redis://localhost:6379
```

### Cloud Options

#### Option A: Redis Cloud (Recommended)
1. Go to [Redis Cloud](https://redis.com/try-free/)
2. Sign up for free account
3. Create a new database
4. Get connection details

```env
REDIS_URL=redis://default:<password>@redis-12345.c123.us-east-1-1.ec2.cloud.redislabs.com:12345
```

**Cost:** Free tier includes 30MB

#### Option B: Upstash Redis
1. Go to [Upstash](https://upstash.com/)
2. Create database
3. Copy connection string

**Cost:** Free tier includes 10,000 commands/day

---

## 3. Google Maps API (Geocoding)

**Purpose:** Convert addresses to coordinates (e.g., "123 Main St" → lat/lng)

### Setup Steps:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Geocoding API"
   - Go to "APIs & Services" → "Library"
   - Search for "Geocoding API"
   - Click "Enable"
4. Create credentials
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "API Key"
   - Copy the API key

**Environment Variable:**
```env
GOOGLE_MAPS_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

**Cost:** 
- Free: $200 credit/month (≈40,000 requests)
- After: $5 per 1,000 requests

**Optional:** Restrict API key
- Go to API key settings
- Add "HTTP referrers" or "IP addresses" restriction
- Restrict to "Geocoding API" only

**Can Skip If:** You don't need address geocoding feature

---

## 4. Cloudinary (Image/File Uploads)

**Purpose:** Store user profile pictures and booking attachments

### Setup Steps:

1. Go to [Cloudinary](https://cloudinary.com/)
2. Sign up for free account
3. Go to Dashboard
4. Copy credentials from "Account Details"

**Environment Variables:**
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz123456
```

**Alternative Setup (URL format):**
```env
CLOUDINARY_URL=cloudinary://123456789012345:abcdefghijklmnopqrstuvwxyz123456@your_cloud_name
```

**Cost:** 
- Free tier: 25GB storage, 25GB bandwidth/month
- Paid: Starts at $99/month

**Can Skip If:** You don't need file upload functionality (profile pictures, attachments)

---

## 5. Firebase Cloud Messaging (Push Notifications)

**Purpose:** Send push notifications to mobile apps

### Setup Steps:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use existing)
3. Go to Project Settings (gear icon)
4. Go to "Cloud Messaging" tab
5. Copy "Server key"

**Environment Variable:**
```env
FCM_SERVER_KEY=AAAA1234567890abcdefghijklmnopqrstuvwxyz
```

**For Full Setup (Service Account):**
1. Go to Project Settings → "Service Accounts"
2. Click "Generate new private key"
3. Download JSON file
4. Save as `firebase-service-account.json` in project root
5. Update code to use service account instead of server key

**Cost:** Free (unlimited notifications)

**Can Skip If:** You don't need push notifications

---

## 6. Google OAuth (Social Login)

**Purpose:** Allow users to sign in with Google account

### Setup Steps:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (same as Maps API)
3. Go to "APIs & Services" → "Credentials"
4. Click "Create Credentials" → "OAuth 2.0 Client ID"
5. Configure OAuth consent screen (if first time)
   - User Type: External
   - App name: "Go Pick Up"
   - Support email: your email
6. Create OAuth Client ID
   - Application type: "Web application"
   - Authorized redirect URIs: `http://localhost:3000/api/auth/google/callback`
   - For production, add: `https://yourdomain.com/api/auth/google/callback`
7. Copy Client ID and Client Secret

**Environment Variables:**
```env
GOOGLE_CLIENT_ID=123456789012-abcdefghijklmnopqrstuvwxyz.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
```

**Cost:** Free

**Can Skip If:** You only want email/password authentication

---

## 7. JWT Secret (Required)

**Purpose:** Sign and verify authentication tokens

**Generate a strong secret:**

```bash
# Option 1: OpenSSL
openssl rand -base64 32

# Option 2: Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Option 3: Online
# Visit: https://generate-secret.vercel.app/32
```

**Environment Variable:**
```env
JWT_SECRET=your_generated_secret_here_make_it_long_and_random
```

**Important:** 
- NEVER commit this to git
- Use different secrets for dev/staging/production
- Change immediately if compromised

---

## Complete .env File Example

### Minimal Setup (Local Development)
```env
# Server
PORT=3000
NODE_ENV=development

# Database (Local)
MONGO_URI=mongodb://localhost:27017/gopickup
REDIS_URL=redis://localhost:6379

# Security
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Optional - Leave empty if not using
GOOGLE_MAPS_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FCM_SERVER_KEY=
```

### Full Setup (Production)
```env
# Server
PORT=3000
NODE_ENV=production

# Database (Cloud)
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/gopickup
REDIS_URL=redis://default:password@redis-12345.cloud.redislabs.com:12345

# Security
JWT_SECRET=<strong-random-secret-from-openssl>

# Google Maps
GOOGLE_MAPS_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz123456

# Google OAuth
GOOGLE_CLIENT_ID=123456789012-abcdefghijklmnopqrstuvwxyz.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz

# Firebase
FCM_SERVER_KEY=AAAA1234567890abcdefghijklmnopqrstuvwxyz
```

---

## Quick Setup Checklist

### Minimum to Run Locally
- [ ] Install MongoDB locally OR use Docker
- [ ] Install Redis locally OR use Docker
- [ ] Generate JWT secret
- [ ] Create .env file with above three

### For Full Functionality
- [ ] MongoDB Atlas account (or local)
- [ ] Redis Cloud account (or local)
- [ ] Google Cloud project with Maps API enabled
- [ ] Cloudinary account
- [ ] Firebase project with FCM enabled
- [ ] Google OAuth credentials
- [ ] All API keys in .env file

---

## Testing Your Setup

### 1. Test MongoDB Connection
```bash
# If using Docker
docker exec -it gopickup-mongo mongosh

# If local
mongosh
```

### 2. Test Redis Connection
```bash
# If using Docker
docker exec -it gopickup-redis redis-cli ping

# If local
redis-cli ping
# Should return: PONG
```

### 3. Test API Keys
```bash
# Start the server
npm run dev

# Test health endpoint
curl http://localhost:3000/health

# Test geocoding (if Google Maps configured)
curl "http://localhost:3000/api/maps/geocode?address=1600+Amphitheatre+Parkway,+Mountain+View,+CA"
```

---

## Cost Summary

| Service | Free Tier | Paid Plans Start At |
|---------|-----------|---------------------|
| MongoDB Atlas | 512MB storage | $9/month |
| Redis Cloud | 30MB | $5/month |
| Google Maps | $200 credit/month | $5/1000 requests |
| Cloudinary | 25GB storage | $99/month |
| Firebase FCM | Unlimited | Free |
| Google OAuth | Unlimited | Free |

**Total for MVP:** $0 (using free tiers)

---

## Security Best Practices

1. **Never commit .env to git**
   - Already in .gitignore
   - Use .env.example for reference

2. **Use different secrets for each environment**
   - Development
   - Staging
   - Production

3. **Rotate secrets regularly**
   - Every 90 days recommended
   - Immediately if compromised

4. **Restrict API keys**
   - Google Maps: Restrict to specific APIs
   - Cloudinary: Restrict to specific domains
   - Firebase: Enable App Check

5. **Use environment-specific credentials**
   - Don't use production keys in development

---

## Troubleshooting

### "MongoDB connection error"
- Check MONGO_URI format
- Verify network access in MongoDB Atlas
- Check username/password

### "Redis connection failed"
- Verify Redis is running: `redis-cli ping`
- Check REDIS_URL format
- For cloud: verify password

### "Google Maps API error"
- Verify API is enabled in Google Cloud Console
- Check billing is enabled (even for free tier)
- Verify API key is correct

### "Cloudinary upload failed"
- Verify all three credentials (cloud name, API key, secret)
- Check upload preset settings
- Verify account is active

---

## Need Help?

- MongoDB: https://docs.mongodb.com/
- Redis: https://redis.io/docs/
- Google Maps: https://developers.google.com/maps/documentation
- Cloudinary: https://cloudinary.com/documentation
- Firebase: https://firebase.google.com/docs/cloud-messaging
- Google OAuth: https://developers.google.com/identity/protocols/oauth2
