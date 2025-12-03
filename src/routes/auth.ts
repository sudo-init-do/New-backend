import express from 'express';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User, { IUser } from '../models/User';
import { AppError } from '../utils/errorHandler';
import {
    signAccessToken,
    signRefreshToken,
    signEmailVerificationToken,
    signPasswordResetToken,
    verifyToken
} from '../utils/jwt';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/email';
import { redisClient } from '../utils/redis';
import crypto from 'crypto';

const router = express.Router();

// --- REGISTER ---
router.post(
    '/signup',
    [
        body('email').isEmail().withMessage('Enter a valid email'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        body('name').notEmpty().withMessage('Name is required'),
    ],
    async (req: express.Request, res: express.Response, next: express.NextFunction) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return next(new AppError(errors.array()[0].msg, 400));
        }

        const { name, email, password, role } = req.body;

        try {
            let user = await User.findOne({ email });
            if (user) {
                return next(new AppError('User already exists', 400));
            }

            user = new User({
                name,
                email,
                password, // Pre-save hook handles hashing
                role: role || 'user',
                isVerified: false
            });

            // Generate verification token
            const verificationToken = signEmailVerificationToken({ sub: user.id });
            user.verificationToken = verificationToken;

            await user.save();

            // Send verification email
            await sendVerificationEmail(user, verificationToken);

            // Generate tokens for immediate login (optional, or force verify first)
            const accessToken = signAccessToken({ sub: user.id, role: user.role });
            const refreshToken = signRefreshToken({ sub: user.id });

            // Store refresh token
            await redisClient.hSet(`refresh_tokens:${user.id}`, refreshToken, '1');

            res.status(201).json({
                message: 'User registered. Please check your email to verify your account.',
                accessToken,
                refreshToken,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isVerified: user.isVerified
                },
            });
        } catch (err) {
            next(err);
        }
    }
);

// --- LOGIN ---
router.post(
    '/login',
    [
        body('email').isEmail().withMessage('Enter a valid email'),
        body('password').exists().withMessage('Password is required'),
    ],
    async (req: express.Request, res: express.Response, next: express.NextFunction) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return next(new AppError(errors.array()[0].msg, 400));
        }

        const { email, password } = req.body;

        try {
            const user = await User.findOne({ email });
            if (!user) {
                return next(new AppError('Invalid credentials', 401));
            }

            // Check password (using method on schema if available, or direct compare if not)
            // Assuming User model has a method or we use bcrypt here. 
            // Since previous implementation relied on pre-save hook for hashing, we need to compare.
            // For now, let's assume we need to import bcrypt to compare if not on model.
            // But wait, the previous implementation didn't show the model methods.
            // I'll assume standard bcrypt usage.
            const bcrypt = require('bcryptjs');
            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return next(new AppError('Invalid credentials', 401));
            }

            const accessToken = signAccessToken({ sub: user.id, role: user.role });
            const refreshToken = signRefreshToken({ sub: user.id });

            // Store refresh token
            await redisClient.hSet(`refresh_tokens:${user.id}`, refreshToken, '1');

            res.json({
                accessToken,
                refreshToken,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isVerified: user.isVerified
                },
            });
        } catch (err) {
            next(err);
        }
    }
);

// --- REFRESH TOKEN ---
router.post('/refresh', async (req, res, next) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        return next(new AppError('Refresh token is required', 400));
    }

    try {
        const payload = verifyToken(refreshToken) as any;
        if (!payload) {
            return next(new AppError('Invalid or expired refresh token', 401));
        }

        // Check if token exists in Redis
        const stored = await redisClient.hGet(`refresh_tokens:${payload.sub}`, refreshToken);
        if (!stored) {
            return next(new AppError('Refresh token has been revoked or invalid', 401));
        }

        // Generate new tokens
        const user = await User.findById(payload.sub);
        if (!user) {
            return next(new AppError('User not found', 404));
        }

        const newAccessToken = signAccessToken({ sub: user.id, role: user.role });
        const newRefreshToken = signRefreshToken({ sub: user.id });

        // Rotate tokens: remove old, add new
        await redisClient.hDel(`refresh_tokens:${user.id}`, refreshToken);
        await redisClient.hSet(`refresh_tokens:${user.id}`, newRefreshToken, '1');

        res.json({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        });
    } catch (err) {
        next(new AppError('Invalid refresh token', 401));
    }
});

// --- LOGOUT ---
router.post('/logout', async (req, res, next) => {
    const { refreshToken } = req.body;
    if (refreshToken) {
        try {
            const payload = verifyToken(refreshToken) as any;
            if (payload) {
                await redisClient.hDel(`refresh_tokens:${payload.sub}`, refreshToken);
            }
        } catch (e) {
            // Ignore error on logout
        }
    }
    res.json({ message: 'Logged out successfully' });
});

// --- VERIFY EMAIL ---
router.get('/verify-email', async (req, res, next) => {
    const { token } = req.query;
    if (!token) return next(new AppError('Token is required', 400));

    try {
        const payload = verifyToken(token as string) as any;
        if (!payload) return next(new AppError('Invalid or expired token', 400));

        const user = await User.findOne({
            _id: payload.sub,
            verificationToken: token
        });

        if (!user) return next(new AppError('Invalid token', 400));

        user.isVerified = true;
        user.verificationToken = undefined;
        await user.save();

        res.json({ message: 'Email verified successfully' });
    } catch (err) {
        next(err);
    }
});

// --- FORGOT PASSWORD ---
router.post('/forgot-password', async (req, res, next) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            // Don't reveal if user exists
            return res.json({ message: 'If an account exists, a reset email has been sent.' });
        }

        const resetToken = signPasswordResetToken({ sub: user.id });
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hour
        await user.save();

        await sendPasswordResetEmail(user, resetToken);

        res.json({ message: 'If an account exists, a reset email has been sent.' });
    } catch (err) {
        next(err);
    }
});

// --- RESET PASSWORD ---
router.post('/reset-password', async (req, res, next) => {
    const { token, newPassword } = req.body;
    try {
        const payload = verifyToken(token) as any;
        if (!payload) return next(new AppError('Invalid or expired token', 400));

        const user = await User.findOne({
            _id: payload.sub,
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) return next(new AppError('Invalid or expired token', 400));

        // Hash new password
        const bcrypt = require('bcryptjs');
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.json({ message: 'Password reset successfully' });
    } catch (err) {
        next(err);
    }
});

// --- GOOGLE OAUTH ---
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get(
    '/google/callback',
    passport.authenticate('google', { failureRedirect: '/login', session: false }),
    async (req, res) => {
        const user = req.user as any;
        const accessToken = signAccessToken({ sub: user.id, role: user.role });
        const refreshToken = signRefreshToken({ sub: user.id });

        await redisClient.hSet(`refresh_tokens:${user.id}`, refreshToken, '1');

        // Redirect to frontend with tokens
        res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}?accessToken=${accessToken}&refreshToken=${refreshToken}`);
    }
);

export default router;
