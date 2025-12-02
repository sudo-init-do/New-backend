# Go Pick Up App - Backend API

Production-ready Node.js/Express/TypeScript backend for a logistics pickup service.

## Tech Stack
- **Runtime**: Node.js 20
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB (Mongoose)
- **Caching**: Redis
- **Real-time**: Socket.io
- **Auth**: JWT, Passport (Google OAuth)
- **Validation**: Joi
- **File Upload**: Multer + Cloudinary
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting
- **Process Manager**: PM2

## Project Structure
```
├── src/
│   ├── index.ts              # Main application entry
│   ├── socket.ts             # Socket.io configuration
│   ├── seed.ts               # Database seeding script
│   ├── models/               # Mongoose models
│   │   ├── User.ts
│   │   ├── Booking.ts
│   │   └── Message.ts
│   ├── routes/               # API routes
│   │   ├── auth.ts           # Authentication
│   │   ├── users.ts          # User management
│   │   ├── bookings.ts       # Booking CRUD
│   │   ├── chat.ts           # Chat history
│   │   ├── maps.ts           # Google Maps proxy
│   │   ├── notifications.ts  # Push notifications
│   │   └── services.ts       # Service listings
│   ├── middleware/           # Custom middleware
│   │   ├── auth.ts           # JWT authentication
│   │   └── validate.ts       # Joi validation
│   ├── utils/                # Utilities
│   │   ├── errorHandler.ts   # Error handling & logging
│   │   ├── cloudinary.ts     # Cloudinary config
│   │   └── redis.ts          # Redis client
│   └── types/                # TypeScript definitions
│       └── express.d.ts
├── tests/                    # Jest tests
│   └── auth.test.ts
├── Dockerfile                # Docker configuration
├── docker-compose.yml        # Docker Compose setup
├── ecosystem.config.js       # PM2 configuration
└── package.json
```

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/gopickup
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_super_secret_jwt_key_change_this
GOOGLE_MAPS_KEY=your_google_maps_api_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
FCM_SERVER_KEY=your_firebase_server_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
NODE_ENV=development
```

### 3. Run Locally

**Development Mode** (with hot reload):
```bash
npm run dev
```

**Production Build**:
```bash
npm run build
npm start
```

### 4. Docker Deployment
```bash
docker-compose up --build
```

### 5. Seed Database
```bash
npm run seed
```

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication

#### Register User
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890"
}

Response: 201 Created
{
  "_id": "...",
  "name": "John Doe",
  "email": "john@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "_id": "...",
  "name": "John Doe",
  "email": "john@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Google OAuth
```http
GET /api/auth/google
# Redirects to Google OAuth consent screen

GET /api/auth/google/callback
# Callback URL after Google authentication
```

### Users (Protected Routes)

**All user routes require Bearer token in Authorization header:**
```
Authorization: Bearer <your_jwt_token>
```

#### Get Profile
```http
GET /api/users/profile

Response: 200 OK
{
  "_id": "...",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "photoUrl": "https://...",
  "pushToken": "...",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### Update Profile
```http
PUT /api/users/profile
Content-Type: application/json

{
  "name": "John Updated",
  "phone": "9876543210",
  "pushToken": "fcm_token_here"
}

Response: 200 OK
{
  "_id": "...",
  "name": "John Updated",
  ...
}
```

#### Upload Avatar
```http
POST /api/users/avatar
Content-Type: multipart/form-data

avatar: <file>

Response: 200 OK
{
  "_id": "...",
  "photoUrl": "https://res.cloudinary.com/...",
  ...
}
```

### Bookings (Protected Routes)

#### Create Booking
```http
POST /api/bookings
Content-Type: application/json

{
  "type": "truck",
  "weight": 500,
  "pickupAddress": "123 Main St, City",
  "dropoffAddress": "456 Elm St, City",
  "date": "2024-12-15T10:00:00Z",
  "notes": "Fragile items"
}

Response: 201 Created
{
  "_id": "...",
  "userId": "...",
  "type": "truck",
  "weight": 500,
  "pickupAddress": "123 Main St, City",
  "dropoffAddress": "456 Elm St, City",
  "date": "2024-12-15T10:00:00.000Z",
  "status": "pending",
  "notes": "Fragile items",
  "createdAt": "...",
  "updatedAt": "..."
}
```

#### Get All Bookings
```http
GET /api/bookings

Response: 200 OK
[
  {
    "_id": "...",
    "type": "truck",
    "status": "pending",
    ...
  },
  ...
]
```

#### Get Single Booking
```http
GET /api/bookings/:id

Response: 200 OK
{
  "_id": "...",
  "type": "truck",
  ...
}
```

#### Update Booking
```http
PUT /api/bookings/:id
Content-Type: application/json

{
  "status": "confirmed",
  "notes": "Updated notes"
}

Response: 200 OK
{
  "_id": "...",
  "status": "confirmed",
  ...
}
```

### Chat (Protected Routes)

#### Get Chat History
```http
GET /api/chat/:bookingId

Response: 200 OK
[
  {
    "_id": "...",
    "bookingId": "...",
    "userId": {
      "_id": "...",
      "name": "John Doe",
      "photoUrl": "..."
    },
    "text": "Hello!",
    "createdAt": "..."
  },
  ...
]
```

### Services (Public)

#### List Services
```http
GET /api/services

Response: 200 OK
[
  {
    "id": "truck-1",
    "type": "Truck",
    "capacity": "1000kg",
    "basePrice": 50,
    "description": "Heavy duty truck for large moves"
  },
  {
    "id": "van-1",
    "type": "Van",
    "capacity": "500kg",
    "basePrice": 30,
    "description": "Compact van for small deliveries"
  }
]
```

### Maps (Public)

#### Geocode Address
```http
GET /api/maps/geocode?address=123 Main St, New York

Response: 200 OK
[
  {
    "formatted_address": "123 Main St, New York, NY, USA",
    "geometry": {
      "location": {
        "lat": 40.7128,
        "lng": -74.0060
      }
    },
    ...
  }
]
```

### Notifications (Protected)

#### Send Push Notification
```http
POST /api/notifications/send
Content-Type: application/json

{
  "userId": "...",
  "title": "Booking Confirmed",
  "body": "Your booking has been confirmed!"
}

Response: 200 OK
{
  "success": true,
  "message": "Notification sent"
}
```

### Health Check

```http
GET /health

Response: 200 OK
{
  "status": "ok",
  "uptime": 12345.67,
  "timestamp": "2024-12-02T10:00:00.000Z"
}
```

## WebSocket (Socket.io)

### Connection
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: 'your_jwt_token'
  }
});
```

### Events

#### Join Booking Room
```javascript
socket.emit('join_booking', bookingId);
```

#### Send Message
```javascript
socket.emit('send_message', {
  bookingId: '...',
  text: 'Hello from client!'
});
```

#### Receive Message
```javascript
socket.on('receive_message', (message) => {
  console.log(message);
  // { bookingId, userId, text, createdAt }
});
```

## Testing

Run tests:
```bash
npm test
```

## Deployment

### Using PM2 (Recommended for Production)

```bash
# Build the project
npm run build

# Start with PM2
pm2 start ecosystem.config.js

# Monitor
pm2 monit

# Logs
pm2 logs

# Stop
pm2 stop go-pickup-api
```

### Using Docker

```bash
# Build image
docker build -t go-pickup-api .

# Run container
docker run -p 3000:3000 --env-file .env go-pickup-api
```

### Deployment Platforms

- **DigitalOcean**: Use App Platform or Droplet with PM2
- **AWS**: ECS, Elastic Beanstalk, or EC2
- **Heroku**: `git push heroku main`
- **Railway**: Connect GitHub repo

## Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: 100 requests per minute per IP
- **JWT**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Joi schemas on all routes
- **Error Handling**: Centralized error handler

## Performance Optimizations

- **MongoDB Indexes**: On userId in bookings, bookingId in messages
- **Redis Caching**: Session management and JWT caching
- **Async/Await**: Non-blocking I/O throughout
- **PM2 Cluster Mode**: Multi-core utilization
- **Compression**: Gzip responses (can be added)

## License

ISC

## Author

Go Pick Up Team
