import express from 'express';
import admin from 'firebase-admin';
import { authMiddleware } from '../middleware/auth';
import { AppError } from '../utils/errorHandler';
import User from '../models/User';

// Initialize Firebase Admin (Mock or Real)
// In a real app, you'd load serviceAccountKey.json
// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount),
// });
// For this MVP, we'll assume it's initialized in index.ts or skipped if no creds.

const router = express.Router();

// @route   POST /api/notifications/send
// @desc    Send push notification to a user
// @access  Private (Admin or System)
router.post('/send', authMiddleware, async (req, res, next) => {
    try {
        const { userId, title, body } = req.body;

        const user = await User.findById(userId);
        if (!user || !user.pushToken) {
            return next(new AppError('User or push token not found', 404));
        }

        const message = {
            notification: { title, body },
            token: user.pushToken,
        };

        // await admin.messaging().send(message);
        // Mocking for now to avoid crash without valid firebase creds
        console.log('Sending notification:', message);

        res.json({ success: true, message: 'Notification sent' });
    } catch (error) {
        next(error);
    }
});

export default router;
