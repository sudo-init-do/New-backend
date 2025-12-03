import express from 'express';
import Booking from '../models/Booking';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import Joi from 'joi';
import { AppError } from '../utils/errorHandler';
import { body, validationResult } from 'express-validator';

const router = express.Router();

const createBookingSchema = Joi.object({
    type: Joi.string().valid('truck', 'van').required(),
    weight: Joi.number().required(),
    pickupAddress: Joi.string().required(),
    dropoffAddress: Joi.string().required(),
    date: Joi.date().required(),
    notes: Joi.string().optional(),
    pickupLocation: Joi.object({
        lat: Joi.number().required(),
        lng: Joi.number().required()
    }).optional(),
    dropoffLocation: Joi.object({
        lat: Joi.number().required(),
        lng: Joi.number().required()
    }).optional(),
    price: Joi.number().optional()
});

const updateBookingSchema = Joi.object({
    status: Joi.string().valid('pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled').optional(),
    notes: Joi.string().optional(),
});

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private (User)
router.post('/', authMiddleware, validate(createBookingSchema), async (req, res, next) => {
    try {
        const booking = await Booking.create({
            ...req.body,
            userId: req.user!.id,
            status: 'pending'
        });
        res.status(201).json(booking);
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/bookings/available
// @desc    Get available bookings for drivers
// @access  Private (Driver)
router.get('/available', authMiddleware, requireRole(['driver', 'admin']), async (req, res, next) => {
    try {
        const bookings = await Booking.find({ status: 'pending' }).sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/bookings
// @desc    Get all bookings for current user (or all for admin)
// @access  Private
router.get('/', authMiddleware, async (req, res, next) => {
    try {
        let query = {};
        // @ts-ignore
        if (req.user.role === 'admin') {
            query = {};
            // @ts-ignore
        } else if (req.user.role === 'driver') {
            // @ts-ignore
            query = { driverId: req.user.id };
        } else {
            // @ts-ignore
            query = { userId: req.user.id };
        }

        const bookings = await Booking.find(query).sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/bookings/:id
// @desc    Get single booking
// @access  Private
router.get('/:id', authMiddleware, async (req, res, next) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return next(new AppError('Booking not found', 404));
        }

        // Check ownership/permission
        // @ts-ignore
        if (req.user.role !== 'admin' &&
            // @ts-ignore
            booking.userId.toString() !== req.user.id &&
            // @ts-ignore
            booking.driverId?.toString() !== req.user.id) {
            return next(new AppError('Not authorized to view this booking', 403));
        }

        res.json(booking);
    } catch (error) {
        next(error);
    }
});

// @route   POST /api/bookings/:id/accept
// @desc    Accept a booking (Driver only)
// @access  Private (Driver)
router.post('/:id/accept', authMiddleware, requireRole(['driver']), async (req, res, next) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return next(new AppError('Booking not found', 404));
        }

        if (booking.status !== 'pending') {
            return next(new AppError('Booking is no longer available', 400));
        }

        booking.driverId = req.user!.id as any;
        booking.status = 'assigned';
        await booking.save();

        res.json(booking);
    } catch (error) {
        next(error);
    }
});

// @route   PATCH /api/bookings/:id/status
// @desc    Update booking status (Driver/Admin)
// @access  Private (Driver/Admin)
router.patch('/:id/status', authMiddleware, requireRole(['driver', 'admin']), async (req, res, next) => {
    const { status } = req.body;

    if (!['in_progress', 'completed', 'cancelled'].includes(status)) {
        return next(new AppError('Invalid status update', 400));
    }

    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return next(new AppError('Booking not found', 404));
        }

        // Verify driver owns this booking
        // @ts-ignore
        if (req.user.role === 'driver' && booking.driverId?.toString() !== req.user.id) {
            return next(new AppError('Not authorized', 403));
        }

        booking.status = status;
        await booking.save();

        res.json(booking);
    } catch (error) {
        next(error);
    }
});

// @route   POST /api/bookings/:id/rate
// @desc    Rate a completed booking (User only)
// @access  Private (User)
router.post('/:id/rate', authMiddleware, [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('review').optional().isString()
], async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return next(new AppError(errors.array()[0].msg, 400));
    }

    try {
        const booking = await Booking.findOne({
            _id: req.params.id,
            // @ts-ignore
            userId: req.user.id,
            status: 'completed'
        });

        if (!booking) {
            return next(new AppError('Booking not found or not completed', 404));
        }

        if (booking.rating) {
            return next(new AppError('Booking already rated', 400));
        }

        booking.rating = req.body.rating;
        booking.review = req.body.review;
        await booking.save();

        res.json(booking);
    } catch (error) {
        next(error);
    }
});

export default router;
