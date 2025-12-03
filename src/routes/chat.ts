import express from 'express';
import Message from '../models/Message';
import { authMiddleware } from '../middleware/auth';
import { AppError } from '../utils/errorHandler';

const router = express.Router();

// @route   GET /api/chat/:bookingId
// @desc    Get chat history for a booking
// @access  Private
router.get('/:bookingId', authMiddleware, async (req, res, next) => {
    try {
        const messages = await Message.find({ bookingId: req.params.bookingId })
            .sort({ createdAt: 1 })
            .populate('userId', 'name photoUrl');

        res.json(messages);
    } catch (error) {
        next(error);
    }
});

export default router;
