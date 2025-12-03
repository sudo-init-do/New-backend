import express from 'express';
import User from '../models/User';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validate';
import Joi from 'joi';
import multer from 'multer';
import cloudinary from '../utils/cloudinary';
import { AppError } from '../utils/errorHandler';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const updateProfileSchema = Joi.object({
    name: Joi.string().optional(),
    phone: Joi.string().optional(),
    pushToken: Joi.string().optional(),
});

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', authMiddleware, async (req, res, next) => {
    try {
        const user = await User.findById(req.user!.id).select('-password');
        if (!user) {
            return next(new AppError('User not found', 404));
        }
        res.json(user);
    } catch (error) {
        next(error);
    }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authMiddleware, validate(updateProfileSchema), async (req, res, next) => {
    try {
        const user = await User.findByIdAndUpdate(req.user!.id, req.body, {
            new: true,
            runValidators: true,
        }).select('-password');

        res.json(user);
    } catch (error) {
        next(error);
    }
});

// @route   POST /api/users/avatar
// @desc    Upload profile picture
// @access  Private
router.post('/avatar', authMiddleware, upload.single('avatar'), async (req, res, next) => {
    try {
        if (!req.file) {
            return next(new AppError('Please upload a file', 400));
        }

        // Convert buffer to base64
        const b64 = Buffer.from(req.file.buffer).toString('base64');
        let dataURI = 'data:' + req.file.mimetype + ';base64,' + b64;

        const result = await cloudinary.uploader.upload(dataURI, {
            folder: 'go-pickup/avatars',
        });

        const user = await User.findByIdAndUpdate(
            req.user!.id,
            { photoUrl: result.secure_url },
            { new: true }
        ).select('-password');

        res.json(user);
    } catch (error) {
        next(error);
    }
});

export default router;
