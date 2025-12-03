import express from 'express';
import http from 'http';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Server } from 'socket.io';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';

import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import bookingRoutes from './routes/bookings';
import chatRoutes from './routes/chat';
import mapRoutes from './routes/maps';
import notificationRoutes from './routes/notifications';
import serviceRoutes from './routes/services';
import paymentRoutes from './routes/payments';
import analyticsRoutes from './routes/analytics';

import { errorHandler, logger } from './utils/errorHandler';
import { setupSocket } from './socket';
import { connectRedis } from './utils/redis';
import User from './models/User';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*', // Allow all for mobile app
        methods: ['GET', 'POST'],
    },
});

// Connect to MongoDB
mongoose
    .connect(process.env.MONGO_URI as string)
    .then(() => logger.info('MongoDB Connected'))
    .catch((err) => logger.error('MongoDB Connection Error:', err));

// Connect to Redis
connectRedis();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Passport Config
passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID || 'mock_id',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock_secret',
            callbackURL: '/api/auth/google/callback',
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await User.findOne({ googleId: profile.id });
                if (!user) {
                    user = await User.create({
                        googleId: profile.id,
                        name: profile.displayName,
                        email: profile.emails?.[0].value,
                        avatar: profile.photos?.[0].value,
                        role: 'user',
                        isVerified: true // Google users are verified
                    });
                }
                return done(null, user);
            } catch (err) {
                return done(err, undefined);
            }
        }
    )
);
app.use(passport.initialize());

// Socket.io Setup
setupSocket(io);

// Swagger Docs
try {
    const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} catch (e) {
    logger.warn('Swagger file not found, skipping docs');
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/maps', mapRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        uptime: process.uptime(),
        timestamp: new Date(),
    });
});

// Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});
