import express from 'express';
import { authMiddleware } from '../middleware/auth';
import Payment from '../models/Payment';
import Booking from '../models/Booking';
import { processPayment } from '../services/payment';
import { AppError } from '../utils/errorHandler';
import { body, validationResult } from 'express-validator';

const router = express.Router();

// @route   POST /api/payments/charge
// @desc    Process a payment for a booking
// @access  Private
router.post(
    '/charge',
    authMiddleware,
    [
        body('bookingId').notEmpty().withMessage('Booking ID is required'),
        body('amount').isNumeric().withMessage('Amount must be a number'),
        body('source').notEmpty().withMessage('Payment source (token) is required'),
        body('provider').isIn(['stripe', 'paypal']).withMessage('Invalid provider')
    ],
    async (req: express.Request, res: express.Response, next: express.NextFunction) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return next(new AppError(errors.array()[0].msg, 400));
        }

        const { bookingId, amount, source, provider } = req.body;

        try {
            const booking = await Booking.findById(bookingId);
            if (!booking) {
                return next(new AppError('Booking not found', 404));
            }

            // Verify user owns booking
            // @ts-ignore
            if (booking.userId.toString() !== req.user.id) {
                return next(new AppError('Not authorized', 403));
            }

            // Process payment
            const result = await processPayment(amount, 'USD', source);

            if (result.success) {
                const payment = await Payment.create({
                    bookingId,
                    // @ts-ignore
                    userId: req.user.id,
                    amount,
                    provider,
                    transactionId: result.transactionId,
                    status: result.status
                });

                // Update booking status if needed
                // booking.status = 'confirmed';
                // await booking.save();

                res.status(201).json(payment);
            } else {
                return next(new AppError('Payment failed', 400));
            }
        } catch (error) {
            next(error);
        }
    }
);

// @route   GET /api/payments/history
// @desc    Get payment history for user
// @access  Private
router.get('/history', authMiddleware, async (req, res, next) => {
    try {
        // @ts-ignore
        const payments = await Payment.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(payments);
    } catch (error) {
        next(error);
    }
});

export default router;
